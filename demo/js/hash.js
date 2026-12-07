/**
 * Tiến trình 1.2: Băm mật khẩu (SHA-256 thuần JavaScript)
 * Hỗ trợ chạy hoàn toàn offline qua giao thức file:// (không phụ thuộc Web Crypto API).
 */
(function (global) {
    "use strict";

    // Lấy n số nguyên tố đầu tiên để sinh các hằng số chuẩn FIPS 180-4
    function getFirstPrimes(count) {
        var primes = [];
        var candidate = 2;
        while (primes.length < count) {
            var isPrime = true;
            for (var i = 0; i < primes.length; i++) {
                var p = primes[i];
                if (p * p > candidate) break;
                if (candidate % p === 0) {
                    isPrime = false;
                    break;
                }
            }
            if (isPrime) primes.push(candidate);
            candidate++;
        }
        return primes;
    }

    function fractionalBits32(value) {
        var frac = value - Math.floor(value);
        return Math.floor(frac * 4294967296) >>> 0;
    }

    var PRIMES = getFirstPrimes(64);
    var INITIAL_HASH = new Uint32Array(8);
    var ROUND_CONSTANTS = new Uint32Array(64);

    for (var i = 0; i < 8; i++) {
        INITIAL_HASH[i] = fractionalBits32(Math.sqrt(PRIMES[i]));
    }
    for (var j = 0; j < 64; j++) {
        ROUND_CONSTANTS[j] = fractionalBits32(Math.cbrt(PRIMES[j]));
    }

    function rotr(value, bits) {
        return (value >>> bits) | (value << (32 - bits));
    }

    function encodeUtf8Bytes(text) {
        var str = String(text === undefined || text === null ? "" : text);
        var bytes = [];
        for (var idx = 0; idx < str.length; idx++) {
            var code = str.charCodeAt(idx);
            if (code < 0x80) {
                bytes.push(code);
            } else if (code < 0x800) {
                bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
            } else if (code >= 0xd800 && code <= 0xdbff && idx + 1 < str.length) {
                var low = str.charCodeAt(idx + 1);
                if (low >= 0xdc00 && low <= 0xdfff) {
                    var cp = 0x10000 + ((code - 0xd800) << 10) + (low - 0xdc00);
                    bytes.push(
                        0xf0 | (cp >> 18),
                        0x80 | ((cp >> 12) & 0x3f),
                        0x80 | ((cp >> 6) & 0x3f),
                        0x80 | (cp & 0x3f)
                    );
                    idx++;
                } else {
                    bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
                }
            } else {
                bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
            }
        }
        return bytes;
    }

    /**
     * Tính mã băm SHA-256 dạng chuỗi hex 64 ký tự chữ thường.
     * @param {string} plainText Chuỗi đầu vào
     * @returns {string} Chuỗi hex 64 ký tự
     */
    function sha256(plainText) {
        var msgBytes = encodeUtf8Bytes(plainText);
        var bitLength = msgBytes.length * 8;

        // Padding: thêm bit 1 (0x80), đệm 0x00 cho đến khi độ dài ≡ 56 (mod 64)
        msgBytes.push(0x80);
        while (msgBytes.length % 64 !== 56) {
            msgBytes.push(0x00);
        }

        // Gắn 64-bit độ dài ban đầu theo big-endian
        var highBits = Math.floor(bitLength / 4294967296);
        var lowBits = bitLength >>> 0;
        for (var b = 3; b >= 0; b--) {
            msgBytes.push((highBits >>> (b * 8)) & 0xff);
        }
        for (var b2 = 3; b2 >= 0; b2--) {
            msgBytes.push((lowBits >>> (b2 * 8)) & 0xff);
        }

        var state = new Uint32Array(INITIAL_HASH);
        var schedule = new Uint32Array(64);

        for (var offset = 0; offset < msgBytes.length; offset += 64) {
            for (var t = 0; t < 16; t++) {
                var pos = offset + t * 4;
                schedule[t] = (
                    (msgBytes[pos] << 24) |
                    (msgBytes[pos + 1] << 16) |
                    (msgBytes[pos + 2] << 8) |
                    msgBytes[pos + 3]
                ) >>> 0;
            }
            for (var t2 = 16; t2 < 64; t2++) {
                var w15 = schedule[t2 - 15];
                var w2 = schedule[t2 - 2];
                var s0 = rotr(w15, 7) ^ rotr(w15, 18) ^ (w15 >>> 3);
                var s1 = rotr(w2, 17) ^ rotr(w2, 19) ^ (w2 >>> 10);
                schedule[t2] = (schedule[t2 - 16] + s0 + schedule[t2 - 7] + s1) >>> 0;
            }

            var a = state[0];
            var bVar = state[1];
            var c = state[2];
            var d = state[3];
            var e = state[4];
            var f = state[5];
            var g = state[6];
            var h = state[7];

            for (var round = 0; round < 64; round++) {
                var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
                var ch = (e & f) ^ ((~e) & g);
                var temp1 = (h + S1 + ch + ROUND_CONSTANTS[round] + schedule[round]) >>> 0;
                var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
                var maj = (a & bVar) ^ (a & c) ^ (bVar & c);
                var temp2 = (S0 + maj) >>> 0;

                h = g;
                g = f;
                f = e;
                e = (d + temp1) >>> 0;
                d = c;
                c = bVar;
                bVar = a;
                a = (temp1 + temp2) >>> 0;
            }

            state[0] = (state[0] + a) >>> 0;
            state[1] = (state[1] + bVar) >>> 0;
            state[2] = (state[2] + c) >>> 0;
            state[3] = (state[3] + d) >>> 0;
            state[4] = (state[4] + e) >>> 0;
            state[5] = (state[5] + f) >>> 0;
            state[6] = (state[6] + g) >>> 0;
            state[7] = (state[7] + h) >>> 0;
        }

        var hex = "";
        for (var s = 0; s < 8; s++) {
            var part = state[s].toString(16);
            while (part.length < 8) part = "0" + part;
            hex += part;
        }
        return hex;
    }

    global.LoginHash = {
        sha256: sha256
    };
})(window);
