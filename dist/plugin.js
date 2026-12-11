var capacitorFreerasp = (function (exports, core) {
    'use strict';

    const Talsec = core.registerPlugin('Freerasp', {});

    /**
     * Terminates the app. Used when the native channel reports an unexpected callback.
     */
    const onInvalidCallback = () => {
        Talsec.onInvalidCallback();
    };

    /**
     * The only error type rejected by the freeRASP API.
     */
    class TalsecError extends Error {
        constructor(code, message) {
            super(message);
            this.name = 'TalsecError';
            this.code = code;
            Object.setPrototypeOf(this, TalsecError.prototype);
        }
    }
    /**
     * Runs a native call and rethrows any failure as a {@link TalsecError}.
     */
    const wrapNative = async (code, fn) => {
        var _a;
        try {
            return await fn();
        }
        catch (e) {
            if (e instanceof TalsecError) {
                throw e;
            }
            throw new TalsecError(code, (_a = e === null || e === void 0 ? void 0 : e.message) !== null && _a !== void 0 ? _a : String(e));
        }
    };
    /**
     * Rejects calls of Android-only features on iOS.
     */
    const unsupportedOnIos = (feature) => new TalsecError('unsupported-platform', `${feature} is not available on iOS`);

    const isIos = () => core.Capacitor.getPlatform() === 'ios';
    /**
     * Android only. Adds an app to the malware whitelist, so it isn't reported as malware.
     */
    const addToWhitelist = async (packageName) => {
        if (isIos()) {
            throw unsupportedOnIos('Malware detection');
        }
        await wrapNative('malware-failure', () => Talsec.addToWhitelist({ packageName }));
    };
    /**
     * Blocks or unblocks screen capture of the app screen.
     */
    const blockScreenCapture = async (enable) => {
        await wrapNative('talsec-failure', () => Talsec.blockScreenCapture({ enable }));
    };
    /**
     * Returns whether screen capture of the app screen is blocked.
     */
    const isScreenCaptureBlocked = async () => {
        const { result } = await wrapNative('talsec-failure', () => Talsec.isScreenCaptureBlocked());
        return result;
    };
    /**
     * Android only. Prevents accessibility services from reading or controlling
     * the app screen.
     */
    const blockScreenControl = async (enable) => {
        if (isIos()) {
            throw unsupportedOnIos('Screen control blocking');
        }
        await wrapNative('talsec-failure', () => Talsec.blockScreenControl({ enable }));
    };
    /**
     * Android only. Returns whether screen control is blocked.
     */
    const isScreenControlBlocked = async () => {
        if (isIos()) {
            throw unsupportedOnIos('Screen control blocking');
        }
        const { result } = await wrapNative('talsec-failure', () => Talsec.isScreenControlBlocked());
        return result;
    };
    /**
     * Android only. Hides overlay windows of other apps over the app screen.
     * Requires Android 12+ and the `HIDE_OVERLAY_WINDOWS` permission.
     *
     * @returns whether the request was applied
     */
    const blockOverlayWindows = async (enable) => {
        if (isIos()) {
            throw unsupportedOnIos('Overlay windows blocking');
        }
        const { result } = await wrapNative('talsec-failure', () => Talsec.blockOverlayWindows({ enable }));
        return result;
    };
    /**
     * Android only. Returns whether overlay windows of other apps are hidden.
     */
    const isOverlayWindowsBlocked = async () => {
        if (isIos()) {
            throw unsupportedOnIos('Overlay windows blocking');
        }
        const { result } = await wrapNative('talsec-failure', () => Talsec.isOverlayWindowsBlocked());
        return result;
    };
    /**
     * Android only. Starts the ongoing call (cellular and VoIP) detection.
     * Call states are reported through the `ongoingCall` threat action.
     */
    const startOngoingCallDetection = async () => {
        if (isIos()) {
            throw unsupportedOnIos('Ongoing call detection');
        }
        await wrapNative('talsec-failure', () => Talsec.startOngoingCallDetection());
    };
    /**
     * Android only. Stops the ongoing call detection.
     */
    const stopOngoingCallDetection = async () => {
        if (isIos()) {
            throw unsupportedOnIos('Ongoing call detection');
        }
        await wrapNative('talsec-failure', () => Talsec.stopOngoingCallDetection());
    };
    /**
     * Stores an external ID, sent to the backend with the security logs.
     */
    const storeExternalId = async (data) => {
        await wrapNative('external-id-failure', () => Talsec.storeExternalId({ data }));
    };
    /**
     * Removes the stored external ID.
     */
    const removeExternalId = async () => {
        await wrapNative('external-id-failure', () => Talsec.removeExternalId());
    };
    /**
     * Android only. Returns the app icon of the given package as a base64-encoded PNG.
     */
    const getAppIcon = async (packageName) => {
        if (isIos()) {
            throw unsupportedOnIos('App icon retrieval for malware detection');
        }
        const { result } = await wrapNative('malware-failure', () => Talsec.getAppIcon({ packageName }));
        if (typeof result !== 'string') {
            throw new TalsecError('malware-failure', 'App icon is not available');
        }
        return result;
    };
    /**
     * Android only. Decrypts packed data protected by a key bound to the app. The key never leaves the SDK.
     * Can be called before `startFreeRASP`.
     *
     * @param data base64-encoded packed data
     * @returns base64-encoded decrypted data
     * @throws {TalsecError} with the `packed-data-failure` code when the input is not valid base64, or when the
     * packed data is invalid or cannot be decrypted or authenticated
     */
    const decryptPackedData = async (data) => {
        if (isIos()) {
            throw unsupportedOnIos('Packed data decryption');
        }
        const { result } = await wrapNative('packed-data-failure', () => Talsec.decryptPackedData({ data }));
        if (typeof result !== 'string') {
            throw new TalsecError('packed-data-failure', 'Decrypted data is not available');
        }
        return result;
    };

    class Threat {
        constructor(value) {
            this.value = value;
        }
        static getValues() {
            return core.Capacitor.getPlatform() === 'android'
                ? [
                    this.AppIntegrity,
                    this.PrivilegedAccess,
                    this.Debug,
                    this.Hooks,
                    this.Passcode,
                    this.Simulator,
                    this.SecureHardwareNotAvailable,
                    this.SystemVPN,
                    this.DeviceBinding,
                    this.UnofficialStore,
                    this.ObfuscationIssues,
                    this.DevMode,
                    this.Malware,
                    this.ADBEnabled,
                    this.Screenshot,
                    this.ScreenRecording,
                    this.MultiInstance,
                    this.TimeSpoofing,
                    this.LocationSpoofing,
                    this.UnsecureWifi,
                    this.Automation,
                    this.Bootloader,
                    this.OngoingCall,
                ]
                : [
                    this.AppIntegrity,
                    this.PrivilegedAccess,
                    this.Debug,
                    this.Hooks,
                    this.Passcode,
                    this.Simulator,
                    this.SecureHardwareNotAvailable,
                    this.SystemVPN,
                    this.DeviceBinding,
                    this.DeviceID,
                    this.UnofficialStore,
                    this.Screenshot,
                    this.ScreenRecording,
                    this.TimeSpoofing,
                ];
        }
    }
    Threat.AppIntegrity = new Threat(0);
    Threat.PrivilegedAccess = new Threat(0);
    Threat.Debug = new Threat(0);
    Threat.Hooks = new Threat(0);
    Threat.Passcode = new Threat(0);
    Threat.Simulator = new Threat(0);
    Threat.SecureHardwareNotAvailable = new Threat(0);
    Threat.SystemVPN = new Threat(0);
    Threat.DeviceBinding = new Threat(0);
    Threat.DeviceID = new Threat(0);
    Threat.UnofficialStore = new Threat(0);
    Threat.ObfuscationIssues = new Threat(0);
    Threat.DevMode = new Threat(0);
    Threat.Malware = new Threat(0);
    Threat.ADBEnabled = new Threat(0);
    Threat.Screenshot = new Threat(0);
    Threat.ScreenRecording = new Threat(0);
    Threat.MultiInstance = new Threat(0);
    Threat.TimeSpoofing = new Threat(0);
    Threat.LocationSpoofing = new Threat(0);
    Threat.UnsecureWifi = new Threat(0);
    Threat.Automation = new Threat(0);
    Threat.Bootloader = new Threat(0);
    Threat.OngoingCall = new Threat(0);

    class RaspExecutionState {
        constructor(value) {
            this.value = value;
        }
        static getValues() {
            return [this.FastChecksFinished, this.CriticalChecksFinished, this.PostponedChecksFinished];
        }
    }
    RaspExecutionState.FastChecksFinished = new RaspExecutionState(0);
    RaspExecutionState.CriticalChecksFinished = new RaspExecutionState(0);
    RaspExecutionState.PostponedChecksFinished = new RaspExecutionState(0);

    const getThreatCount = () => {
        return Threat.getValues().length;
    };
    const getRaspExecutionStateCount = () => {
        return RaspExecutionState.getValues().length;
    };
    const itemsHaveType = (data, expectedType) => {
        return data.every((item) => typeof item === expectedType);
    };

    const getThreatIdentifiers = async () => {
        const { ids } = await Talsec.getThreatIdentifiers();
        if (ids.length !== getThreatCount() || !itemsHaveType(ids, 'number')) {
            onInvalidCallback();
        }
        return ids;
    };
    const getThreatChannelData = async () => {
        const { ids } = await Talsec.getThreatChannelData();
        if (ids.length !== 4 || !itemsHaveType(ids, 'string')) {
            onInvalidCallback();
        }
        return ids;
    };
    const prepareThreatMapping = async () => {
        const newValues = await getThreatIdentifiers();
        const threats = Threat.getValues();
        try {
            threats.map((threat, index) => {
                threat.value = newValues[index];
            });
        }
        catch (err) {
            console.error('Could not map Talsec threats', err);
        }
    };

    // parses base64-encoded malware data to SuspiciousAppInfo[]
    const parseMalwareData = async (data) => {
        return new Promise((resolve, reject) => {
            try {
                const suspiciousAppData = data.map((entry) => toSuspiciousAppInfo(entry));
                resolve(suspiciousAppData);
            }
            catch (error) {
                reject(`Parsing app data failed: ${error}`);
            }
        });
    };
    const toSuspiciousAppInfo = (base64Value) => {
        const data = JSON.parse(atob(base64Value));
        const packageInfo = data.packageInfo;
        return {
            packageInfo,
            reasons: data.reasons,
            permissions: data.permissions,
        };
    };

    let eventsListener$1 = null;
    let threatChannel = null;
    let threatKey = null;
    let threatMalwareKey = null;
    let threatCallStateKey = null;
    const callStates = ['STARTED', 'ONGOING', 'STOPPED'];
    const isCallState = (value) => typeof value === 'string' && callStates.includes(value);
    let isInitializing$1 = false;
    let isMappingPrepared$1 = false;
    const registerThreatListener = async (config) => {
        if (isInitializing$1) {
            return;
        }
        isInitializing$1 = true;
        await removeThreatListener();
        if (!threatChannel || !threatKey || !threatMalwareKey || !threatCallStateKey) {
            [threatChannel, threatKey, threatMalwareKey, threatCallStateKey] = await getThreatChannelData();
        }
        if (!isMappingPrepared$1) {
            await prepareThreatMapping();
            isMappingPrepared$1 = true;
        }
        if (!threatChannel) {
            onInvalidCallback();
            return;
        }
        eventsListener$1 = await Talsec.addListener(threatChannel, async (event) => {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z;
            if (!threatKey || !threatMalwareKey || !threatCallStateKey) {
                onInvalidCallback();
                return;
            }
            switch (event[threatKey]) {
                case Threat.PrivilegedAccess.value:
                    (_a = config.privilegedAccess) === null || _a === void 0 ? void 0 : _a.call(config);
                    break;
                case Threat.Debug.value:
                    (_b = config.debug) === null || _b === void 0 ? void 0 : _b.call(config);
                    break;
                case Threat.Simulator.value:
                    (_c = config.simulator) === null || _c === void 0 ? void 0 : _c.call(config);
                    break;
                case Threat.AppIntegrity.value:
                    (_d = config.appIntegrity) === null || _d === void 0 ? void 0 : _d.call(config);
                    break;
                case Threat.UnofficialStore.value:
                    (_e = config.unofficialStore) === null || _e === void 0 ? void 0 : _e.call(config);
                    break;
                case Threat.Hooks.value:
                    (_f = config.hooks) === null || _f === void 0 ? void 0 : _f.call(config);
                    break;
                case Threat.DeviceBinding.value:
                    (_g = config.deviceBinding) === null || _g === void 0 ? void 0 : _g.call(config);
                    break;
                case Threat.Passcode.value:
                    (_h = config.passcode) === null || _h === void 0 ? void 0 : _h.call(config);
                    break;
                case Threat.SecureHardwareNotAvailable.value:
                    (_j = config.secureHardwareNotAvailable) === null || _j === void 0 ? void 0 : _j.call(config);
                    break;
                case Threat.ObfuscationIssues.value:
                    (_k = config.obfuscationIssues) === null || _k === void 0 ? void 0 : _k.call(config);
                    break;
                case Threat.DeviceID.value:
                    (_l = config.deviceID) === null || _l === void 0 ? void 0 : _l.call(config);
                    break;
                case Threat.DevMode.value:
                    (_m = config.devMode) === null || _m === void 0 ? void 0 : _m.call(config);
                    break;
                case Threat.SystemVPN.value:
                    (_o = config.systemVPN) === null || _o === void 0 ? void 0 : _o.call(config);
                    break;
                case Threat.Malware.value:
                    (_p = config.malware) === null || _p === void 0 ? void 0 : _p.call(config, await parseMalwareData(event[threatMalwareKey]));
                    break;
                case Threat.ADBEnabled.value:
                    (_q = config.adbEnabled) === null || _q === void 0 ? void 0 : _q.call(config);
                    break;
                case Threat.Screenshot.value:
                    (_r = config.screenshot) === null || _r === void 0 ? void 0 : _r.call(config);
                    break;
                case Threat.ScreenRecording.value:
                    (_s = config.screenRecording) === null || _s === void 0 ? void 0 : _s.call(config);
                    break;
                case Threat.MultiInstance.value:
                    (_t = config.multiInstance) === null || _t === void 0 ? void 0 : _t.call(config);
                    break;
                case Threat.TimeSpoofing.value:
                    (_u = config.timeSpoofing) === null || _u === void 0 ? void 0 : _u.call(config);
                    break;
                case Threat.LocationSpoofing.value:
                    (_v = config.locationSpoofing) === null || _v === void 0 ? void 0 : _v.call(config);
                    break;
                case Threat.UnsecureWifi.value:
                    (_w = config.unsecureWifi) === null || _w === void 0 ? void 0 : _w.call(config);
                    break;
                case Threat.Automation.value:
                    (_x = config.automation) === null || _x === void 0 ? void 0 : _x.call(config);
                    break;
                case Threat.Bootloader.value:
                    (_y = config.bootloader) === null || _y === void 0 ? void 0 : _y.call(config);
                    break;
                case Threat.OngoingCall.value: {
                    const callState = event[threatCallStateKey];
                    if (!isCallState(callState)) {
                        onInvalidCallback();
                        break;
                    }
                    (_z = config.ongoingCall) === null || _z === void 0 ? void 0 : _z.call(config, callState);
                    break;
                }
                default:
                    onInvalidCallback();
                    break;
            }
        });
        isInitializing$1 = false;
    };
    const removeThreatListener = async () => {
        if (!eventsListener$1 || !threatChannel) {
            return;
        }
        await eventsListener$1.remove();
        eventsListener$1 = null;
        await Talsec.removeListenerForEvent({ eventName: threatChannel });
    };

    const getRaspExecutionStateIdentifiers = async () => {
        const { ids } = await Talsec.getRaspExecutionStateIdentifiers();
        if (ids.length !== getRaspExecutionStateCount() || !itemsHaveType(ids, 'number')) {
            onInvalidCallback();
        }
        return ids;
    };
    const getRaspExecutionStateChannelData = async () => {
        const dataLength = 2;
        const { ids } = await Talsec.getRaspExecutionStateChannelData();
        if (ids.length !== dataLength || !itemsHaveType(ids, 'string')) {
            onInvalidCallback();
        }
        return ids;
    };
    const prepareRaspExecutionStateMapping = async () => {
        const newValues = await getRaspExecutionStateIdentifiers();
        const threats = RaspExecutionState.getValues();
        threats.map((threat, index) => {
            threat.value = newValues[index];
        });
    };

    let eventsListener = null;
    let executionStateChannel = null;
    let executionStateKey = null;
    let isInitializing = false;
    let isMappingPrepared = false;
    const registerRaspExecutionStateListener = async (config) => {
        if (isInitializing) {
            return;
        }
        isInitializing = true;
        await removeRaspExecutionStateListener();
        if (!executionStateChannel || !executionStateKey) {
            [executionStateChannel, executionStateKey] = await getRaspExecutionStateChannelData();
        }
        if (!isMappingPrepared) {
            await prepareRaspExecutionStateMapping();
            isMappingPrepared = true;
        }
        if (!executionStateChannel) {
            onInvalidCallback();
            return;
        }
        eventsListener = await Talsec.addListener(executionStateChannel, async (event) => {
            var _a, _b, _c;
            if (!executionStateKey) {
                onInvalidCallback();
                return;
            }
            switch (event[executionStateKey]) {
                case RaspExecutionState.FastChecksFinished.value:
                    (_a = config.fastChecksFinished) === null || _a === void 0 ? void 0 : _a.call(config);
                    break;
                case RaspExecutionState.CriticalChecksFinished.value:
                    (_b = config.criticalChecksFinished) === null || _b === void 0 ? void 0 : _b.call(config);
                    break;
                case RaspExecutionState.PostponedChecksFinished.value:
                    (_c = config.postponedChecksFinished) === null || _c === void 0 ? void 0 : _c.call(config);
                    break;
                default:
                    onInvalidCallback();
                    break;
            }
        });
        isInitializing = false;
    };
    const removeRaspExecutionStateListener = async () => {
        if (!eventsListener || !executionStateChannel) {
            return;
        }
        await eventsListener.remove();
        eventsListener = null;
        await Talsec.removeListenerForEvent({ eventName: executionStateChannel });
    };

    const DEFAULT_SCAN_SCOPE = {
        scopeType: 'SIDELOADED_ONLY',
    };
    const DEFAULT_REASON_MODE = 'HIGHEST_CONFIDENCE';
    const withDetectionDefaults = (config) => {
        var _a, _b;
        return (Object.assign(Object.assign({}, config), { scanScope: (_a = config.scanScope) !== null && _a !== void 0 ? _a : DEFAULT_SCAN_SCOPE, reasonMode: (_b = config.reasonMode) !== null && _b !== void 0 ? _b : DEFAULT_REASON_MODE }));
    };
    const normalizeAndroidConfig = (androidConfig) => {
        if (!androidConfig.suspiciousAppDetectionConfig) {
            return androidConfig;
        }
        return Object.assign(Object.assign({}, androidConfig), { suspiciousAppDetectionConfig: withDetectionDefaults(androidConfig.suspiciousAppDetectionConfig) });
    };
    const withDefaults = (config) => {
        if (!config.androidConfig) {
            return config;
        }
        return Object.assign(Object.assign({}, config), { androidConfig: normalizeAndroidConfig(config.androidConfig) });
    };

    let isRaspStarted = false;
    const startFreeRASP = async (config, actions, raspExecutionStateActions) => {
        await registerThreatListener(actions);
        if (raspExecutionStateActions) {
            await registerRaspExecutionStateListener(raspExecutionStateActions);
        }
        if (isRaspStarted) {
            return;
        }
        await wrapNative('talsec-failure', () => Talsec.talsecStart({ config: withDefaults(config) }));
        isRaspStarted = true;
    };

    exports.TalsecError = TalsecError;
    exports.abortApp = onInvalidCallback;
    exports.addToWhitelist = addToWhitelist;
    exports.blockOverlayWindows = blockOverlayWindows;
    exports.blockScreenCapture = blockScreenCapture;
    exports.blockScreenControl = blockScreenControl;
    exports.decryptPackedData = decryptPackedData;
    exports.getAppIcon = getAppIcon;
    exports.isOverlayWindowsBlocked = isOverlayWindowsBlocked;
    exports.isScreenCaptureBlocked = isScreenCaptureBlocked;
    exports.isScreenControlBlocked = isScreenControlBlocked;
    exports.registerRaspExecutionStateListener = registerRaspExecutionStateListener;
    exports.registerThreatListener = registerThreatListener;
    exports.removeExternalId = removeExternalId;
    exports.removeRaspExecutionStateListener = removeRaspExecutionStateListener;
    exports.removeThreatListener = removeThreatListener;
    exports.startFreeRASP = startFreeRASP;
    exports.startOngoingCallDetection = startOngoingCallDetection;
    exports.stopOngoingCallDetection = stopOngoingCallDetection;
    exports.storeExternalId = storeExternalId;

    Object.defineProperty(exports, '__esModule', { value: true });

    return exports;

})({}, capacitorExports);
//# sourceMappingURL=plugin.js.map
