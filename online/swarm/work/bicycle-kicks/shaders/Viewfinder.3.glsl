#version 300 es

precision highp float;
precision highp int;

struct Pose {
    vec4 fit;
    vec4 turns;
    vec4 lean;
    vec4 display;
    vec4 motion;
    vec4 tape;
    vec4 strip[36];
    vec4 finger;
    vec4 keys;
};
struct Surface {
    vec4 clip;
    vec3 normal;
    vec4 pigment;
    vec3 local;
    vec2 field;
};
layout(std140) uniform Pose_block_0Fragment { Pose _group_0_binding_0_fs; };

uniform highp sampler2D _group_0_binding_1_fs;

smooth in vec3 _vs2fs_location0;
smooth in vec4 _vs2fs_location1;
smooth in vec3 _vs2fs_location2;
smooth in vec2 _vs2fs_location3;
layout(location = 0) out vec4 _fs2p_location0;

vec3 osd(vec3 video, ivec2 at, ivec2 grid) {
    bool local_6 = false;
    vec3 color = vec3(0.0);
    bool local_7 = false;
    int col_1 = -1;
    bool local_8 = false;
    bool local_9 = false;
    bool local_10 = false;
    bool local_11 = false;
    bool local_12 = false;
    bool local_13 = false;
    bool local_14 = false;
    float _e12 = _group_0_binding_0_fs.tape.w;
    bool reverse = (_e12 < 0.0);
    int scale = (reverse ? 2 : 1);
    if (reverse) {
        float _e26 = _group_0_binding_0_fs.motion.w;
        local_6 = (_e26 < 0.9);
    } else {
        local_6 = false;
    }
    bool _e30 = local_6;
    int origin = (_e30 ? (grid.x - 68) : 6);
    int _e34 = (at.x - origin);
    int x = (_e34 / (scale + ((int((scale == 0)) | (int((_e34 == -2147483648)) & int((scale == -1)))) * (1 - scale))));
    int _e49 = (at.y - 6);
    int y = (_e49 / (scale + ((int((scale == 0)) | (int((_e49 == -2147483648)) & int((scale == -1)))) * (1 - scale))));
    int right = ((grid.x - 6) - at.x);
    int bottom = ((grid.y - 1) - at.y);
    float age = _group_0_binding_0_fs.motion.x;
    vec3 white = vec3(1.0, 1.0, 0.95);
    vec3 mint = vec3(0.41, 1.0, 0.86);
    vec3 backing = ((video * 0.26) + vec3(0.012, 0.024, 0.053));
    color = video;
    if ((uint(x) < 40u)) {
        local_7 = (at.x >= origin);
    } else {
        local_7 = false;
    }
    bool left = local_7;
    if ((uint(y) < 9u)) {
        local_8 = (at.y >= 6);
    } else {
        local_8 = false;
    }
    bool _e112 = local_8;
    if (_e112) {
        if (left) {
            col_1 = x;
        }
        if (!(reverse)) {
            local_9 = (uint(right) < 64u);
        } else {
            local_9 = false;
        }
        bool _e120 = local_9;
        if (_e120) {
            col_1 = (103 - right);
        }
    }
    if ((uint((bottom - 10)) < 9u)) {
        local_10 = left;
    } else {
        local_10 = false;
    }
    bool _e131 = local_10;
    if (_e131) {
        local_11 = !(reverse);
    } else {
        local_11 = false;
    }
    bool _e136 = local_11;
    if (_e136) {
        col_1 = (104 + x);
    }
    int _e139 = col_1;
    if ((_e139 >= 0)) {
        int _e146 = col_1;
        int row = ((_e146 >= 104) ? (bottom - 10) : (8 - y));
        int _e152 = col_1;
        int _e158 = col_1;
        float _e164 = _group_0_binding_0_fs.strip[min(uint((_e152 / 4)), 35u)][min(uint((_e158 % 4)), 3u)];
        uint index = (uint(_e164) >> uint((row * 2)));
        uint dot_ = (index & 3u);
        color = ((dot_ >= 2u) ? ((dot_ == 3u) ? mint : white) : ((dot_ == 1u) ? backing : video));
    }
    if ((age >= 0.0)) {
        local_12 = !(reverse);
    } else {
        local_12 = false;
    }
    bool _e187 = local_12;
    if (_e187) {
        if ((uint((bottom - 5)) < 3u)) {
            local_13 = (min(x, right) >= 0);
        } else {
            local_13 = false;
        }
        bool _e199 = local_13;
        if (_e199) {
            float _e203 = _group_0_binding_0_fs.tape.x;
            int head = int((_e203 * float((grid.x - 11))));
            color = ((bottom == 6) ? ((x < head) ? mint : white) : backing);
            if ((abs((head - x)) <= 1)) {
                color = white;
            }
        }
        if ((age < 0.75)) {
            float _e229 = _group_0_binding_0_fs.tape.z;
            ivec2 corner = (abs((at - (grid / ivec2(2)))) - ivec2(int(_e229)));
            if ((max(corner.x, corner.y) == 0)) {
                local_14 = (min(corner.x, corner.y) >= -5);
            } else {
                local_14 = false;
            }
            bool _e246 = local_14;
            if (_e246) {
                vec3 _e247 = color;
                float _e251 = _group_0_binding_0_fs.tape.z;
                color = mix(_e247, ((_e251 < 24.26) ? mint : white), (0.78 * (1.0 - smoothstep(0.24, 0.74, age))));
            }
        }
    }
    vec3 _e263 = color;
    float _e267 = _group_0_binding_0_fs.tape.y;
    return mix(video, _e263, _e267);
}

vec3 monitor(vec3 p, vec2 footprint) {
    vec3 video_1 = vec3(0.0);
    vec4 _e4 = _group_0_binding_0_fs.display;
    vec2 size = _e4.xy;
    vec2 uv = vec2((1.0 + ((32.0 - p.z) / size.x)), (0.5 + (p.y / size.y)));
    vec2 grid_1 = roundEven((size * 0.3));
    vec2 cell = (uv * grid_1);
    vec2 phase = (fract(cell) - vec2(0.5));
    vec2 stepSize = (grid_1 * footprint);
    vec2 aa = clamp((0.43 * stepSize), vec2(0.022), vec2(0.5));
    vec2 edge = ((sign(phase) * 0.5) * smoothstep((vec2(0.5) - aa), (vec2(0.5) + aa), abs(phase)));
    float _e50 = _group_0_binding_0_fs.tape.w;
    float motion = (1.0 - max(0.0, _e50));
    float age_1 = _group_0_binding_0_fs.motion.x;
    float field = floor((age_1 * 30.0));
    float y_1 = floor(cell.y);
    float _e67 = _group_0_binding_0_fs.tape.w;
    float seek = max(0.0, -(_e67));
    float line = (fract((((2.1 * y_1) / grid_1.y) + (0.103 * field))) - 0.5);
    float band = abs(line);
    float tracking = (seek * (1.0 - smoothstep(0.065, 0.192, band)));
    float splice = (seek * (1.0 - smoothstep(0.011, 0.038, band)));
    float tail = (motion * smoothstep((grid_1.y - 5.0), (grid_1.y - 1.0), y_1));
    float tear = (tracking + (0.52 * tail));
    vec2 hash = fract((((y_1 * 0.137) + (field * 0.193)) * vec2(1.0, 3.71)));
    float noise = fract((dot(hash, hash.yx) * 31.73));
    float jump = (fract(((field * 0.618) + 0.31)) - 0.5);
    float slip = (((((noise - 0.32) * tail) * 2.6) + (seek * ((jump * 3.0) + (1.6 * sin(((y_1 * 0.094) + (field * 1.47))))))) + ((tracking * grid_1.x) * (((noise - 0.5) * 0.16) + (0.1 * sign(line)))));
    float roll = ((seek * grid_1.y) * ((jump * 0.074) + ((0.024 * sign(line)) * tracking)));
    vec2 coord = ((((floor(cell) + vec2(0.5)) + edge) + vec2(slip, roll)) / grid_1);
    vec2 sampleUV = ((seek > 0.0) ? fract(coord) : coord);
    vec2 r = (vec2(((0.24 + (seek * 1.24)) + (2.0 * tracking)), 0.24) / grid_1);
    vec2 rows = (r * vec2(1.0, -1.0));
    vec4 _e197 = textureLod(_group_0_binding_1_fs, vec2((sampleUV - r)), 0.0);
    vec4 _e203 = textureLod(_group_0_binding_1_fs, vec2((sampleUV - rows)), 0.0);
    vec3 left_1 = (0.5 * (_e197.xyz + _e203.xyz));
    vec4 _e212 = textureLod(_group_0_binding_1_fs, vec2((sampleUV + r)), 0.0);
    vec4 _e218 = textureLod(_group_0_binding_1_fs, vec2((sampleUV + rows)), 0.0);
    vec3 right_1 = (0.5 * (_e212.xyz + _e218.xyz));
    float split = ((motion * 0.1) + (0.21 * seek));
    vec3 picture = mix(left_1, right_1, vec3((0.5 - split), 0.5, (0.5 + split)));
    float luma = dot(picture, vec3(0.299, 0.587, 0.114));
    vec3 tapeColor = ((mix(vec3(luma), picture, 0.82) * vec3(0.977, 1.0, 1.026)) + (vec3(0.005, 0.013, 0.023) * (1.0 - luma)));
    float grain = fract((((floor((cell.x * 0.125)) + field) * 0.173) + (noise * 7.3)));
    float dropout = (smoothstep(0.988, 1.0, noise) * smoothstep(0.84, 0.99, grain));
    video_1 = ((tapeColor * (1.0 - (0.21 * tear))) + vec3(((((tear * grain) * grain) * 0.58) + (motion * (((noise - 0.5) * 0.019) + (0.138 * dropout))))));
    if ((seek > 0.0)) {
        float fizz = fract(((grain * 19.1) + (floor(cell.x) * 0.398)));
        vec3 snow = (vec3(0.78, 0.93, 1.0) * ((0.12 + (0.67 * fizz)) + (0.3 * grain)));
        float streak = (step(0.83, grain) * smoothstep(0.14, 0.93, tracking));
        vec3 _e323 = video_1;
        video_1 = mix(_e323, (vec3(0.065, 0.19, 0.25) + (luma * vec3(0.64, 0.78, 0.86))), (seek * 0.44));
        vec3 _e337 = video_1;
        video_1 = (_e337 * (1.0 - ((seek * 0.13) * (1.0 - step(1.0, (fract((y_1 * 0.5)) * 2.0))))));
        vec3 _e353 = video_1;
        video_1 = mix(_e353, snow, (tracking * 0.71));
        vec3 _e357 = video_1;
        video_1 = (_e357 + (vec3(0.38, 0.51, 0.56) * (streak + (splice * 0.83))));
    }
    vec3 _e367 = video_1;
    vec3 _e371 = osd(_e367, ivec2(floor(cell)), ivec2(grid_1));
    vec3 coded = (roundEven((_e371 * 31.0)) / vec3(31.0));
    vec3 tint_1 = (vec3(0.036, 0.061, 0.076) + (coded * vec3(0.929, 0.915, 0.86)));
    vec2 mask = (vec2(1.0) - smoothstep(vec2(0.22), vec2(0.52), stepSize));
    vec2 seam = (smoothstep(vec2(0.28), vec2(0.5), abs(phase)) * mask);
    vec3 subpixel = cos((6.283185 * (vec3(phase.x) + vec3(0.333, 0.0, -0.333))));
    vec3 color_1 = (tint_1 * (vec3(((1.045 - (0.19 * seam.x)) - (0.3 * seam.y))) + ((0.058 * subpixel) * mask.x)));
    vec2 border = (min(uv, (vec2(1.0) - uv)) * size);
    float lip = smoothstep(0.0, 11.0, min(border.x, border.y));
    vec2 lens = (uv - vec2(0.5));
    vec3 lcd = ((color_1 * (0.78 + (0.22 * lip))) * (1.0 - (0.33 * dot(lens, lens))));
    float night = _group_0_binding_0_fs.display.z;
    float _e461 = _group_0_binding_0_fs.turns.w;
    float angle = (_e461 + 0.055);
    float _e467 = _group_0_binding_0_fs.lean.x;
    float tilt = (_e467 - 0.053);
    float shift = ((1.29 * angle) + (0.62 * tilt));
    float _e479 = _group_0_binding_0_fs.lean.z;
    float d = ((uv.x + ((0.39 + _e479) * uv.y)) - shift);
    float skylight = (1.0 - smoothstep(0.09, 0.64, d));
    float beam = (1.0 - smoothstep(0.086, 0.103, abs((d - 0.174))));
    float sliver = (1.0 - smoothstep(0.009, 0.016, abs((d - 0.308))));
    float haze = (1.0 - smoothstep(0.035, 0.24, abs((d - 0.17))));
    float gleam = (1.0 - smoothstep(0.0, 0.2, length(vec2((d - 0.303), (0.64 * ((uv.y - 0.04) - tilt))))));
    vec3 sky = mix(vec3(0.66, 0.9, 1.0), vec3(0.35, 0.65, 1.0), night);
    vec3 hot = mix(vec3(1.0, 0.95, 0.76), vec3(0.69, 0.86, 1.0), night);
    vec3 light = ((sky * ((((0.18 * skylight) + (0.115 * haze)) + (0.15 * beam)) + (0.14 * sliver))) + (hot * (((0.47 * gleam) * gleam) + (0.05 * (1.0 - uv.y)))));
    float _e579 = _group_0_binding_0_fs.motion.y;
    vec3 reflected = ((light * (1.0 - (0.53 * night))) * ((1.06 - (0.2 * _e579)) - (0.45 * uv.y)));
    float pad = length(vec2(((uv.x * size.x) + 19.0), ((p.y - 125.0) * 0.58)));
    float _e609 = _group_0_binding_0_fs.keys.z;
    return ((lcd + ((vec3(1.0) - lcd) * reflected)) * mix((1.0 - (0.42 * _e609)), 1.0, smoothstep(20.0, 48.0, pad)));
}

vec3 turn(vec3 p_1, vec2 yaw) {
    float x_1 = ((p_1.x * yaw.y) + (p_1.z * yaw.x));
    float z = ((p_1.z * yaw.y) - (p_1.x * yaw.x));
    float _e20 = _group_0_binding_0_fs.lean.y;
    float _e25 = _group_0_binding_0_fs.lean.x;
    float y_2 = ((p_1.y * _e20) + (z * _e25));
    float _e31 = _group_0_binding_0_fs.lean.w;
    float _e36 = _group_0_binding_0_fs.lean.z;
    float _e42 = _group_0_binding_0_fs.lean.z;
    float _e47 = _group_0_binding_0_fs.lean.w;
    float _e53 = _group_0_binding_0_fs.lean.y;
    float _e59 = _group_0_binding_0_fs.lean.x;
    return vec3(((x_1 * _e31) - (y_2 * _e36)), ((x_1 * _e42) + (y_2 * _e47)), ((z * _e53) - (p_1.y * _e59)));
}

void main() {
    Surface i = Surface(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2, _vs2fs_location3);
    vec3 col = vec3(0.0);
    vec3 tint = vec3(0.0);
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    bool local_3 = false;
    bool local_4 = false;
    bool local_5 = false;
    int k = int((i.pigment.w + 0.5));
    vec2 _e8 = fwidth(i.local.zy);
    vec4 _e11 = _group_0_binding_0_fs.display;
    vec2 footprint_1 = (_e8 / _e11.xy);
    if ((k == 3)) {
        vec3 _e17 = monitor(i.local, footprint_1);
        _fs2p_location0 = vec4(_e17, 1.0);
        return;
    }
    vec3 n = normalize(i.normal);
    float l = dot(n, vec3(-0.51, -0.78, 0.35));
    float _e30 = _group_0_binding_0_fs.display.x;
    float rear = (_e30 + 126.0);
    vec3 p_2 = i.local;
    float f = abs(n.z);
    vec3 warm = vec3(1.0, 0.91, 0.76);
    vec3 fill = vec3(0.53, 0.57, 0.7);
    vec3 base = i.pigment.xyz;
    float rim = ((1.0 - smoothstep(0.05, 0.46, f)) * max(0.0, l));
    float shade = ((k == 4) ? smoothstep(-0.55, 0.11, l) : smoothstep(-0.4, 0.04, l));
    col = (base * mix(fill, vec3(0.93, 0.95, 1.0), shade));
    if ((uint((k - 1)) < 2u)) {
        bool grip = (base.z < 0.0);
        float light_1 = ((i.clip.z < 0.78) ? smoothstep(-0.37, 0.075, l) : smoothstep(-0.12, -0.035, l));
        tint = base;
        if (grip) {
            vec2 bed = abs((base.xy + vec2(0.0, 0.08)));
            float d_1 = (length(max(vec2(0.0), (bed - vec2(0.5, 0.52)))) - 0.42);
            float nail = ((1.0 - smoothstep(-0.028, 0.055, d_1)) * smoothstep(0.44, 0.57, (base.z + 2.0)));
            vec3 skin = (vec3(0.934, 0.572, 0.365) + (vec3(0.018, 0.003, 0.018) * smoothstep(-3.0, -1.0, base.y)));
            vec3 pink = mix(vec3(0.963, 0.637, 0.481), vec3(1.0, 0.774, 0.609), smoothstep(0.6, 0.79, base.y));
            float turn_1 = (base.z + 2.0);
            float crease = abs((((base.y + 2.05) - (0.22 * turn_1)) - (0.15 * base.x)));
            float fold = ((1.0 - smoothstep(0.012, 0.092, crease)) * (1.0 - smoothstep(-0.7, -0.02, turn_1)));
            tint = (mix(skin, pink, nail) - (vec3(0.118, 0.1, 0.068) * fold));
            vec3 _e177 = tint;
            tint = (_e177 - ((vec3(0.047, 0.055, 0.043) * (1.0 - smoothstep(0.012, 0.09, abs(d_1)))) * nail));
        }
        vec3 blush = (vec3(0.68, 0.48, 0.48) + vec3((0.12 * max(0.0, -(n.y)))));
        vec3 _e203 = tint;
        col = (_e203 * mix(blush, vec3(0.99, 0.93, 0.88), light_1));
        vec3 _e210 = col;
        col = (_e210 + ((vec3(0.036, 0.085, 0.083) * smoothstep(0.56, 0.64, l)) + ((0.23 * warm) * rim)));
        vec3 _e228 = col;
        col = mix(vec3(0.24, 0.11, 0.14), _e228, smoothstep(0.02, 0.115, f));
    } else {
        if ((k == 5)) {
            vec2 uv_1 = ((i.local.xy - vec2(171.0, -448.0)) / vec2(67.0, 42.0));
            float _e253 = _group_0_binding_0_fs.turns.x;
            float glint = ((uv_1.x + (0.48 * uv_1.y)) + (_e253 * 0.78));
            col = (vec3(0.024, 0.042, 0.077) + (base * (0.11 + (0.3 * max(0.0, uv_1.y)))));
            float glass = (1.0 - smoothstep(0.76, 1.04, length(uv_1)));
            vec3 _e276 = col;
            col = (_e276 + ((vec3(0.0, 0.23, 0.28) * glass) * smoothstep(-0.23, 0.86, uv_1.y)));
            vec3 _e288 = col;
            col = (_e288 + ((vec3(0.32, 0.59, 0.58) * glass) * (1.0 - smoothstep(0.13, 0.18, abs((glint + 0.16))))));
            vec3 _e304 = col;
            col = (_e304 + ((vec3(0.33, 0.57, 0.64) * glass) * (1.0 - smoothstep(0.015, 0.052, abs((glint - 0.135))))));
        } else {
            if ((k == 7)) {
                float shine = (1.0 - smoothstep(0.0, 11.0, length((p_2.xy - vec2(66.0, -216.0)))));
                _fs2p_location0 = vec4((base + (shine * vec3(0.14, 0.67, 0.36))), 1.0);
                return;
            } else {
                float spec = dot(n, vec3(-0.31, -0.474, 0.824));
                vec3 _e346 = col;
                col = (_e346 + (((base * warm) * 0.12) * smoothstep(0.54, 0.62, l)));
                vec3 _e355 = col;
                col = (_e355 + ((warm * rim) * ((k == 4) ? 0.37 : 0.18)));
                if ((k == 4)) {
                    vec3 _e366 = col;
                    col = (_e366 + (warm * ((0.11 * smoothstep(0.66, 0.92, spec)) + (0.19 * smoothstep(0.952, 0.958, spec)))));
                } else {
                    if ((k == 6)) {
                        vec3 _e382 = col;
                        col = (_e382 + (vec3(0.073, 0.095, 0.101) * smoothstep(0.64, 0.7, spec)));
                        vec3 _e392 = col;
                        col = (_e392 + (vec3(0.11, 0.091, 0.07) * smoothstep(0.933, 0.963, spec)));
                    } else {
                        vec3 _e402 = col;
                        col = (_e402 + ((warm * 0.15) * smoothstep(0.92, 0.95, spec)));
                    }
                }
                if ((k == 4)) {
                    vec3 _e412 = col;
                    col = (_e412 + ((vec3(0.18, 0.14, 0.07) * smoothstep(0.58, 0.67, l)) * (1.0 - smoothstep(0.75, 0.86, l))));
                }
                if ((k == 13)) {
                    float a = dot(n, vec3(-0.36, -0.16, 0.92));
                    vec3 _e435 = col;
                    col = (_e435 * (0.38 + (0.55 * smoothstep(0.61, 0.9, a))));
                    vec3 _e444 = col;
                    col = (_e444 + (warm * ((0.61 * smoothstep(0.94, 0.98, a)) + (0.23 * (1.0 - smoothstep(0.02, 0.08, abs((a - 0.22))))))));
                }
                if ((k == 12)) {
                    vec4 _e471 = _group_0_binding_0_fs.turns;
                    vec3 _e473 = turn(vec3(-1.0, 0.0, 0.0), _e471.xy);
                    float face = dot(n, _e473);
                    float sky_1 = smoothstep(-0.21, 0.84, -(n.y));
                    vec3 enamel = (vec3(1.038, 1.018, 0.993) - vec3((0.117 * smoothstep(-158.0, -71.0, p_2.y))));
                    float bottom_1 = (1.0 - (0.31 * smoothstep(0.26, 0.66, n.y)));
                    vec3 cheek = (mix(vec3(0.75, 0.627, 0.52), vec3(1.24, 1.16, 1.06), sky_1) * bottom_1);
                    float foot = mix(0.5, 1.0, smoothstep(18.0, 48.0, -(p_2.x)));
                    float lip_1 = (smoothstep(0.84, 0.9, face) * (1.0 - smoothstep(0.94, 0.985, face)));
                    col = (base * mix((cheek * foot), enamel, smoothstep(0.94, 0.985, face)));
                    vec3 _e533 = col;
                    col = (_e533 + ((warm * (0.32 + (0.21 * sky_1))) * lip_1));
                    vec3 _e541 = col;
                    col = (_e541 + ((warm * 0.35) * smoothstep(0.83, 0.97, spec)));
                    vec4 _e552 = _group_0_binding_0_fs.finger;
                    vec2 delta = (p_2.zy - _e552.zy);
                    float cover = (1.0 - smoothstep(26.0, 69.0, length((delta * vec2(1.0, 0.84)))));
                    vec3 _e565 = col;
                    float _e572 = _group_0_binding_0_fs.finger.x;
                    float _e583 = _group_0_binding_0_fs.keys.w;
                    col = (_e565 * (1.0 - (((0.46 * cover) * (1.0 - smoothstep(2.0, 95.0, (p_2.x - _e572)))) * _e583)));
                }
                if ((k == 11)) {
                    float edge_1 = abs((abs((p_2.y - 100.0)) - 41.0));
                    float row_1 = (((p_2.x + p_2.z) - rear) * 0.052);
                    float dash = (1.0 - smoothstep(0.27, 0.43, abs((fract(row_1) - 0.5))));
                    vec3 _e612 = col;
                    col = mix(_e612, vec3(0.98, 0.71, 0.34), (dash * (1.0 - smoothstep(1.0, 3.0, edge_1))));
                }
                if ((p_2.z >= (rear - 0.01))) {
                    local = (p_2.z <= (rear + 1.0));
                } else {
                    local = false;
                }
                bool _e635 = local;
                if (_e635) {
                    local_1 = (p_2.y < -210.0);
                } else {
                    local_1 = false;
                }
                bool _e642 = local_1;
                if (_e642) {
                    float d_2 = length(((p_2.xy - vec2(215.0, -315.0)) * vec2(0.92, 1.25)));
                    vec3 _e653 = col;
                    col = (_e653 * mix(vec3(0.67, 0.63, 0.68), vec3(1.0), smoothstep(101.0, 110.0, d_2)));
                }
                if ((k == 10)) {
                    vec2 uv_2 = ((p_2.xy - vec2(278.0, -194.0)) / vec2(55.0));
                    float d_3 = length(uv_2);
                    float level = smoothstep(0.2, 0.86, (uv_2.y - (0.17 * uv_2.x)));
                    vec3 barrel = ((base * vec3(0.6, 0.38, 0.31)) + (vec3(0.44, 0.19, 0.054) * smoothstep(44.0, 72.0, (p_2.z - rear))));
                    vec3 top = (vec3(0.99, 0.233, 0.115) - (level * vec3(0.28, 0.13, 0.04)));
                    col = mix(barrel, top, smoothstep(69.0, 83.0, (p_2.z - rear)));
                    float band_1 = (1.0 - smoothstep(0.025, 0.085, abs((d_3 - 0.85))));
                    vec3 _e724 = col;
                    col = (_e724 + ((warm * band_1) * (0.11 + (0.45 * max(0.0, -(uv_2.y))))));
                    vec3 _e736 = col;
                    col = (_e736 + (vec3(0.61, 0.56, 0.45) * (1.0 - smoothstep(0.14, 0.29, length(((uv_2 + vec2(0.36, 0.56)) * vec2(1.0, 1.7)))))));
                }
                vec3 at_1 = i.local;
                float _e762 = _group_0_binding_0_fs.display.x;
                if ((at_1.z > (_e762 + 129.0))) {
                    local_2 = (at_1.y > 0.0);
                } else {
                    local_2 = false;
                }
                bool _e772 = local_2;
                if (_e772) {
                    vec2 local_15 = (at_1.xy - vec2(183.0, 46.0));
                    float d_4 = length((local_15 - (vec2(1.0, 0.89) * clamp(dot(local_15, vec2(0.56, 0.5)), 0.0, 241.0))));
                    vec3 _e791 = col;
                    col = (_e791 * (1.0 - (0.52 * (1.0 - smoothstep(25.0, 84.0, d_4)))));
                }
            }
        }
    }
    vec3 _e802 = col;
    vec3 blue = (((_e802 * vec3(0.54, 0.65, 0.86)) + (vec3(0.054, 0.128, 0.215) * rim)) + (vec3(0.0, 0.023, 0.048) * smoothstep(0.31, 0.69, l)));
    if ((i.clip.z < 0.78)) {
        local_3 = (k != 5);
    } else {
        local_3 = false;
    }
    bool _e832 = local_3;
    if (_e832) {
        vec2 xy = i.field;
        vec2 d_5 = vec2(((xy.x - (0.33 * xy.y)) * 0.015), (xy.y * 0.017));
        float _e855 = _group_0_binding_0_fs.motion.x;
        float a_1 = (((0.76 * d_5.x) + (0.59 * d_5.y)) + (_e855 * 0.18));
        float b = ((0.98 * d_5.y) - (0.63 * d_5.x));
        float leaves = ((((sin(a_1) + sin(b)) + (0.6 * sin(((2.2 * a_1) + (b * 0.49))))) + (0.32 * cos(((2.8 * b) - a_1)))) + (0.31 * sin(((3.3 * a_1) + (b * 2.2)))));
        float sun = smoothstep(0.19, 0.49, (leaves + (0.57 * smoothstep(0.22, 0.97, l))));
        vec3 _e903 = col;
        col = (_e903 * mix(vec3(0.8, 0.829, 0.912), vec3(1.054, 1.029, 0.98), sun));
        vec3 _e914 = col;
        col = (_e914 + ((sun * vec3(0.045, 0.033, 0.008)) * smoothstep(-0.3, 0.65, l)));
    }
    if (!((k == 8))) {
        local_4 = (k == 1);
    } else {
        local_4 = true;
    }
    bool _e933 = local_4;
    if (_e933) {
        local_5 = (i.clip.z > 0.78);
    } else {
        local_5 = false;
    }
    bool _e941 = local_5;
    if (_e941) {
        vec2 p_3 = (i.local.xy + (vec2(0.41, 0.22) * i.local.z));
        float _e961 = _group_0_binding_0_fs.motion.x;
        float a_2 = (((0.026 * p_3.x) + (0.033 * p_3.y)) + (0.055 * _e961));
        float b_1 = ((0.021 * p_3.y) - (0.041 * p_3.x));
        float canopy = ((((sin(a_2) + sin(b_1)) + (0.53 * sin(((2.6 * a_2) + (0.38 * b_1))))) + (0.46 * cos(((1.7 * b_1) - a_2)))) + (0.33 * sin(((3.1 * b_1) + (2.7 * a_2)))));
        float light_2 = smoothstep(0.52, 1.19, (canopy - (0.008 * (p_3.y - 270.0))));
        vec3 _e1009 = col;
        col = (_e1009 * mix(vec3(0.74, 0.76, 0.82), vec3(1.09, 1.02, 0.96), light_2));
        vec3 _e1020 = col;
        col = (_e1020 + (((warm * light_2) * 0.1) * smoothstep(-0.52, 0.1, l)));
    }
    float grazing = smoothstep(0.16, 0.87, dot(n, vec3(0.45, -0.88, -0.08)));
    vec3 sunlight = ((warm * pow(grazing, 3.0)) * (0.13 + (0.16 * (1.0 - f))));
    vec3 _e1047 = col;
    vec3 day = (((_e1047 * vec3(0.98, 0.911, 0.847)) + sunlight) + vec3(0.006, 0.013, 0.032));
    float _e1062 = _group_0_binding_0_fs.display.z;
    _fs2p_location0 = vec4(mix(day, blue, (0.84 * _e1062)), 1.0);
    return;
}

