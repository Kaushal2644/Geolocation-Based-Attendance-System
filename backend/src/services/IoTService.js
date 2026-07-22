/**
 * Placeholder for future IoT integration.
 * Intended responsibilities (future):
 * - Verify device signatures / tokens
 * - Resolve deviceId -> user binding
 * - Accept device-sent location/time payloads
 * - Normalize data into attendance marking requests
 */

class IoTService {
  async validateDevicePayload(payload) {
    return { ok: false, reason: "Not implemented" };
  }
}

module.exports = { IoTService };
