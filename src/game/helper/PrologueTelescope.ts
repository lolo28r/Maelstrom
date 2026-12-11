import Phaser from 'phaser';
import i18n from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { createSceneNavigationButton, isSceneInteractionBlocked } from './SceneNavigationButton';
import { clampSkyCenter, interestAt, type SkyPoint } from './prologueSky';

export class PrologueTelescope {
    private image: Phaser.GameObjects.Image;
    private maskShape: Phaser.GameObjects.Graphics;
    private mask: Phaser.Display.Masks.GeometryMask;
    private objects: Phaser.GameObjects.GameObject[] = [];
    private center: SkyPoint = { x: 0.55, y: 0.45 };
    private zoom = 1.15;
    private readonly radius = 265;
    private readonly baseScale: number;
    private readonly width: number;
    private readonly height: number;
    private pointers = new Map<number, SkyPoint>();
    private pinchDistance = 0;
    private dwell = 0;
    private candidate?: string;
    private dialogueActive = false;
    private disposed = false;

    constructor(
        private scene: Phaser.Scene,
        private onDiscover: (id: string, done: () => void) => void,
        private onExit: () => void,
    ) {
        this.objects.push(scene.add.rectangle(640, 360, 1280, 720, 0x000000).setDepth(5));
        this.image = scene.add.image(640, 360, 'familySky').setDepth(6);
        const source = this.image.texture.getSourceImage();
        this.width = source.width;
        this.height = source.height;
        this.baseScale = Math.max(1280 / this.width, 720 / this.height);
        this.maskShape = scene.make.graphics({ x: 0, y: 0 });
        this.maskShape.fillStyle(0xffffff).fillCircle(640, 360, this.radius);
        this.mask = this.maskShape.createGeometryMask();
        this.image.setMask(this.mask);
        this.objects.push(this.image);
        const rim = scene.add.graphics().setDepth(7);
        // A soft inner rim without painting stars or altering the source sky.
        for (let i = 0; i < 16; i++) {
            rim.lineStyle(2, 0x000000, (16 - i) / 22);
            rim.strokeCircle(640, 360, this.radius - i);
        }
        this.objects.push(rim);
        this.objects.push(createSceneNavigationButton({
            scene, kind:'back', label:i18n.t('scene_ui.back'),
            onClick: () => this.exit(), isBlocked: () => this.blocked(),
        }));
        this.button(1010, 300, '+', () => this.changeZoom(0.15));
        this.button(1010, 355, '−', () => this.changeZoom(-0.15));

        if (!useGameStore.getState().prologueProgress.controlsSeen) {
            const hint = scene.add.text(640, 660, i18n.t('prologue.controls'), {
                fontFamily: 'serif', fontSize: '17px', color: '#e4dfd1',
                wordWrap: { width: 900 }, align: 'center',
            }).setOrigin(0.5).setDepth(8);
            this.objects.push(hint);
            useGameStore.getState().updatePrologueProgress({ controlsSeen: true });
            scene.tweens.add({ targets: hint, alpha: 0, delay: 6500, duration: 1500 });
        }
        if (scene.input.manager.pointersTotal < 3) scene.input.addPointer(1);
        scene.input.on('pointerdown', this.down);
        scene.input.on('pointermove', this.move);
        scene.input.on('pointerup', this.up);
        scene.input.on('pointerupoutside', this.up);
        scene.input.on('gameout', this.clearPointers);
        scene.input.on('wheel', this.wheel);
        scene.input.keyboard?.on('keydown-ESC', this.exit);
        scene.game.canvas.addEventListener('wheel', this.preventScroll, { passive: false });
        this.refresh();
    }

    private button(x: number, y: number, text: string, action: () => void) {
        const button = this.scene.add.text(x, y, text, {
            fontFamily: 'serif', fontSize: '20px', color: '#e4dfd1',
            backgroundColor: '#111820', padding: { x: 14, y: 10 },
        }).setDepth(8).setInteractive({ useHandCursor: true });
        button.on('pointerdown', () => { if (!this.blocked()) action(); });
        this.objects.push(button);
    }

    private blocked() { return this.disposed || this.dialogueActive || isSceneInteractionBlocked(); }
    private inside(p: SkyPoint) { return Math.hypot(p.x - 640, p.y - 360) < this.radius; }
    private preventScroll = (event: WheelEvent) => { if (!this.disposed && event.cancelable) event.preventDefault(); };
    private clearPointers = () => { this.pointers.clear(); this.pinchDistance = 0; };
    private down = (pointer: Phaser.Input.Pointer) => {
        if (this.blocked() || !this.inside(pointer)) return;
        this.pointers.set(pointer.id, { x: pointer.x, y: pointer.y });
        this.pinchDistance = this.distance();
    };
    private move = (pointer: Phaser.Input.Pointer) => {
        if (this.blocked()) { this.clearPointers(); return; }
        const last = this.pointers.get(pointer.id);
        if (!last || !pointer.isDown) return;
        this.pointers.set(pointer.id, { x: pointer.x, y: pointer.y });
        if (this.pointers.size > 1) {
            const distance = this.distance();
            if (this.pinchDistance > 0) this.changeZoom((distance / this.pinchDistance - 1) * this.zoom);
            this.pinchDistance = distance;
        } else {
            const scale = this.baseScale * this.zoom;
            this.center.x -= (pointer.x - last.x) / (this.width * scale);
            this.center.y -= (pointer.y - last.y) / (this.height * scale);
            this.refresh();
        }
    };
    private up = (pointer: Phaser.Input.Pointer) => { this.pointers.delete(pointer.id); this.pinchDistance = this.distance(); };
    private distance() {
        const points = [...this.pointers.values()];
        return points.length > 1 ? Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y) : 0;
    }
    private wheel = (pointer: Phaser.Input.Pointer, _objects: unknown, _dx: number, dy: number) => {
        if (!this.blocked() && this.inside(pointer)) this.changeZoom(-dy * 0.0015);
    };
    private changeZoom(delta: number) {
        this.zoom = Phaser.Math.Clamp(this.zoom + delta, 1, 2.4);
        this.refresh();
    }
    private refresh() {
        const scale = this.baseScale * this.zoom;
        this.center = clampSkyCenter(this.center, this.width, this.height, scale, this.radius);
        this.image.setScale(scale).setPosition(
            640 + (0.5 - this.center.x) * this.width * scale,
            360 + (0.5 - this.center.y) * this.height * scale,
        );
    }
    private exit = () => { if (!this.blocked()) this.onExit(); };

    update(delta: number) {
        if (this.blocked()) { this.dwell = 0; this.candidate = undefined; this.clearPointers(); return; }
        const zone = interestAt(this.center, this.zoom, useGameStore.getState().prologueProgress.observations);
        if (!zone) { this.dwell = 0; this.candidate = undefined; return; }
        if (zone.id !== this.candidate) { this.candidate = zone.id; this.dwell = 0; }
        this.dwell += Math.min(delta, 100);
        if (this.dwell >= zone.dwellMs) {
            this.dwell = 0;
            this.dialogueActive = true;
            this.clearPointers();
            this.onDiscover(zone.id, () => { this.dialogueActive = false; });
        }
    }

    destroy() {
        this.disposed = true;
        this.scene.input.off('pointerdown', this.down);
        this.scene.input.off('pointermove', this.move);
        this.scene.input.off('pointerup', this.up);
        this.scene.input.off('pointerupoutside', this.up);
        this.scene.input.off('gameout', this.clearPointers);
        this.scene.input.off('wheel', this.wheel);
        this.scene.input.keyboard?.off('keydown-ESC', this.exit);
        this.scene.game.canvas.removeEventListener('wheel', this.preventScroll);
        this.image.clearMask();
        this.mask.destroy();
        this.maskShape.destroy();
        this.objects.forEach((object) => { this.scene.tweens.killTweensOf(object); object.destroy(); });
        this.clearPointers();
    }
}
