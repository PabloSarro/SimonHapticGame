export class LogitechHapticDriver {
    constructor(options = {}) {
        this.device = null;
        this.config = {
            vendorId: 0x046d,        // Logitech
            productId: 0xb042,       // MX Master 4
            hapticFeatureId: 0x0b4e,
            reportId: 0x11,
            reportLength: 19,
            deviceIndex: 2,
            ...options
        };
    }

    get isSupported() {
        return "hid" in navigator;
    }

    get connectedDevice() {
        return this.device && this.device.opened ? this.device : null;
    }

    async connect() {
        if (!this.isSupported) throw new Error("WebHID not supported");

        const devices = await navigator.hid.requestDevice({
            filters: [{ vendorId: this.config.vendorId, productId: this.config.productId }]
        });

        if (!devices.length) throw new Error("No device selected");

        this.device = devices[0];
        if (!this.device.opened) await this.device.open();
        return this.device;
    }

    async disconnect() {
        if (this.connectedDevice) await this.device.close();
        this.device = null;
    }

    async triggerHaptic(effectId) {
        if (!this.connectedDevice) throw new Error("Device disconnected");

        const data = new Uint8Array(this.config.reportLength);
        const view = new DataView(data.buffer);

        view.setUint8(0, this.config.deviceIndex);
        view.setUint16(1, this.config.hapticFeatureId, false);
        view.setUint8(3, effectId);

        await this.device.sendReport(this.config.reportId, data);
    }
}
