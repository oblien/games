#version 300 es

precision highp float;
precision highp int;

struct Lens {
    vec4 eye;
    vec4 projection;
    vec4 frame;
    vec4 impact;
    vec4 angle;
    vec4 light;
    vec4 ball;
    vec4 boots[16];
    vec4 option;
};
struct Skeletons {
    mat4x4 joint[120];
    vec4 lineup;
    vec4 idleWind[2];
    vec4 sleeves[4];
    vec4 fabric[16];
    vec4 hair[8];
    vec4 bike;
    vec4 rolling;
};
struct PackedVertex {
    vec3 position;
    vec3 normal;
    vec3 weights;
    uint id;
    uint fields;
};
struct Vertex {
    vec4 position;
    vec4 normal;
    vec4 weights;
    uint id;
};
struct Lit {
    vec4 position;
    vec3 normal;
    vec3 world;
    vec3 local;
    uvec2 item;
    vec2 uv;
    vec2 fold;
};
const vec3 SUN = vec3(-1.56, 1.0, -0.88);
const vec3 NORTH = vec3(0.637, 1.0, -0.38);
const vec3 SOUTH = vec3(-0.7, 1.0, -0.33);
const vec3 INK = vec3(0.114, 0.092, 0.111);

layout(std140) uniform Lens_block_0Fragment { Lens _group_0_binding_0_fs; };

uniform highp sampler2DShadow _group_1_binding_0_fs;

layout(std140) uniform Skeletons_block_1Fragment { Skeletons _group_0_binding_1_fs; };

smooth in vec3 _vs2fs_location0;
smooth in vec3 _vs2fs_location1;
smooth in vec3 _vs2fs_location2;
flat in uvec2 _vs2fs_location3;
smooth in vec2 _vs2fs_location4;
smooth in vec2 _vs2fs_location5;
layout(location = 0) out vec4 _fs2p_location0;

float seedOak(vec2 p) {
    vec3 a = vec3(0.0);
    a = fract((vec3(p.xyx) * vec3(0.1031, 0.103, 0.0973)));
    vec3 _e10 = a;
    vec3 _e11 = a;
    vec3 _e12 = a;
    a = (_e10 + vec3(dot(_e11, (_e12.yxz + vec3(33.33)))));
    float _e21 = a.x;
    float _e23 = a.y;
    float _e26 = a.z;
    return fract(((_e21 + _e23) * _e26));
}

float leafMass(vec2 p_1) {
    vec2 cell = floor(p_1);
    vec2 f = fract(p_1);
    vec2 s = ((f * f) * (vec2(3.0) - (2.0 * f)));
    float _e10 = seedOak(cell);
    float _e15 = seedOak((cell + vec2(1.0, 0.0)));
    float _e22 = seedOak((cell + vec2(0.0, 1.0)));
    float _e26 = seedOak((cell + vec2(1.0)));
    return mix(mix(_e10, _e15, s.x), mix(_e22, _e26, s.x), s.y);
}

float canopy(vec3 p_2) {
    float t = _group_0_binding_0_fs.frame.x;
    float _e20 = _group_0_binding_0_fs.projection.z;
    vec2 pt = ((p_2.xz + (vec2(1.56, 0.88) * p_2.y)) + ((_e20 == 22.0) ? vec2(-4.0, -2.5) : vec2(0.0)));
    float crown = (pt.y - ((2.68 + (3.29 * cos(((0.269 * pt.x) + 1.3)))) + (0.96 * cos(((0.731 * pt.x) - 0.8)))));
    float far = ((-(pt.y) - 12.7) + (3.61 * sin(((0.301 * pt.x) + 0.68))));
    float edge = max(far, crown);
    if ((edge < -4.4)) {
        return 0.0;
    }
    vec2 q_6 = vec2((pt.x - (0.251 * pt.y)), (pt.y + (0.311 * pt.x)));
    float _e78 = leafMass((q_6 * vec2(0.65, 0.88)));
    float _e83 = leafMass((q_6 * vec2(1.61, 2.21)));
    vec2 flutter = vec2(sin(((1.07 * t) + (19.0 * _e78))), cos(((1.35 * t) + (21.0 * _e83))));
    float _e104 = leafMass(((q_6 * vec2(4.6, 6.13)) + (flutter * 0.062)));
    float gap = (((0.43 * _e78) + (0.39 * _e83)) + (0.18 * _e104));
    float shade = smoothstep(-0.54, 0.56, (edge + ((gap - 0.48) * 9.4)));
    float speckles = (1.0 - smoothstep(0.152, 0.271, (gap + (0.263 * (_e104 - 0.5)))));
    return (shade * (1.0 - (0.977 * speckles)));
}

vec3 primary(float moon) {
    return normalize(mix(SUN, NORTH, moon));
}

float rake(vec3 n, float moon_1) {
    vec3 _e2 = primary(moon_1);
    return max(dot(n, _e2), ((moon_1 * dot(n, vec3(-0.5535889, 0.7908413, -0.26097766))) - 0.14));
}

vec2 atlas(vec2 q, bool secondary) {
    float _e5 = _group_0_binding_0_fs.light.x;
    float _e12 = _group_0_binding_0_fs.light.y;
    vec2 p_6 = (((q - vec2(_e5, 0.0)) / vec2(_e12)) + vec2(0.5));
    float _e30 = _group_0_binding_0_fs.frame.w;
    return vec2(p_6.x, ((_e30 > 0.005) ? ((p_6.y * 0.5) + (secondary ? 0.5 : 0.0)) : p_6.y));
}

float coverage(vec2 uv, float depth) {
    float _e4 = textureLod(_group_1_binding_0_fs, vec3(uv, depth), 0.0);
    return _e4;
}

float sunExposure(vec3 p_3, vec3 normal) {
    float _e7 = _group_0_binding_0_fs.frame.w;
    vec3 direction = mix(SUN, NORTH, _e7);
    float _e12 = _group_0_binding_0_fs.light.y;
    float texel = (_e12 / 2048.0);
    float slope = (1.0 - clamp(dot(normal, normalize(direction)), 0.0, 1.0));
    vec3 q_7 = (p_3 + ((normal * texel) * (0.61 + (slope * 1.29))));
    vec2 _e35 = atlas((q_7.xz - (direction.xz * q_7.y)), false);
    float biasRef = (0.975 - (0.22 * ((q_7.y + 0.0018) + (texel * 0.46))));
    vec2 d = vec2(0.00033203125, 0.00013671875);
    vec2 b = vec2(-(d.y), d.x);
    float _e54 = coverage((_e35 + d), biasRef);
    float _e56 = coverage((_e35 - d), biasRef);
    float _e59 = coverage((_e35 + b), biasRef);
    float _e62 = coverage((_e35 - b), biasRef);
    float blocked = ((((_e54 + _e56) + _e59) + _e62) * 0.25);
    return smoothstep(0.08, 0.91, blocked);
}

bool selectedKit(uint mask) {
    float _e4 = _group_0_binding_1_fs.lineup.x;
    return ((uint(max(0.0, _e4)) & mask) != 0u);
}

bool blonde(uint id) {
    bool local_33 = false;
    if ((id == 1u)) {
        bool _e6 = selectedKit(1u);
        local_33 = _e6;
    } else {
        local_33 = false;
    }
    bool _e8 = local_33;
    return _e8;
}

bool curls(uint id_1) {
    bool local_34 = false;
    if ((id_1 == 7u)) {
        bool _e6 = selectedKit(4u);
        local_34 = _e6;
    } else {
        local_34 = false;
    }
    bool _e8 = local_34;
    return _e8;
}

bool chestnut(uint id_2) {
    bool local_35 = false;
    if ((id_2 == 6u)) {
        bool _e6 = selectedKit(2u);
        local_35 = _e6;
    } else {
        local_35 = false;
    }
    bool _e8 = local_35;
    return _e8;
}

vec3 complexion(uint id_3) {
    bool local_36 = false;
    bool local_37 = false;
    bool _e1 = blonde(id_3);
    if (!(_e1)) {
        bool _e5 = curls(id_3);
        local_36 = _e5;
    } else {
        local_36 = true;
    }
    bool _e7 = local_36;
    if (!(_e7)) {
        bool _e11 = chestnut(id_3);
        local_37 = _e11;
    } else {
        local_37 = true;
    }
    bool _e13 = local_37;
    if (_e13) {
        return vec3(1.0, 0.792, 0.62);
    }
    switch(id_3) {
        case 1u: {
            return vec3(0.757, 0.444, 0.276);
        }
        case 2u: {
            return vec3(0.874, 0.584, 0.396);
        }
        case 3u: {
            return vec3(1.0, 0.8, 0.589);
        }
        case 4u: {
            return vec3(0.835, 0.48, 0.298);
        }
        case 5u: {
            return vec3(0.986, 0.718, 0.511);
        }
        case 6u: {
            return vec3(0.945, 0.631, 0.389);
        }
        case 7u: {
            return vec3(0.672, 0.367, 0.232);
        }
        default: {
            return vec3(0.987, 0.736, 0.476);
        }
    }
}

vec3 pigment(uint k, uint id_4) {
    bool local_38 = false;
    bool local_39 = false;
    bool local_40 = false;
    bool local_41 = false;
    bool local_42 = false;
    bool local_43 = false;
    bool local_44 = false;
    bool local_45 = false;
    bool local_46 = false;
    bool local_47 = false;
    bool local_48 = false;
    bool local_49 = false;
    bool local_50 = false;
    if (!((id_4 < 3u))) {
        local_38 = (id_4 == 6u);
    } else {
        local_38 = true;
    }
    bool home = local_38;
    vec3 cream = vec3(1.0, 0.951, 0.819);
    vec3 denim = vec3(0.231, 0.258, 0.284);
    vec3 tan_ = vec3(0.748, 0.593, 0.388);
    vec3 sneaker = (home ? vec3(0.079, 0.353, 0.303) : vec3(0.886, 0.297, 0.158));
    if (!((k == 7u))) {
        local_39 = (k == 18u);
    } else {
        local_39 = true;
    }
    bool _e40 = local_39;
    if (_e40) {
        bool _e41 = blonde(id_4);
        if (_e41) {
            return vec3(0.746, 0.588, 0.429);
        }
        bool _e46 = curls(id_4);
        if (_e46) {
            return vec3(0.727, 0.526, 0.321);
        }
        bool _e51 = chestnut(id_4);
        if (_e51) {
            return vec3(0.364, 0.191, 0.151);
        }
        switch(id_4) {
            case 1u: {
                return vec3(0.287, 0.141, 0.09);
            }
            case 2u: {
                return vec3(0.191, 0.148, 0.134);
            }
            case 3u: {
                return vec3(0.654, 0.32, 0.133);
            }
            case 4u: {
                return vec3(0.245, 0.135, 0.122);
            }
            case 5u: {
                return vec3(0.178, 0.126, 0.118);
            }
            case 6u: {
                return vec3(0.482, 0.24, 0.097);
            }
            case 7u: {
                return vec3(0.141, 0.099, 0.12);
            }
            default: {
                return vec3(0.188, 0.159, 0.143);
            }
        }
    }
    if (!((k == 0u))) {
        local_40 = (k == 14u);
    } else {
        local_40 = true;
    }
    bool _e96 = local_40;
    if (!(_e96)) {
        local_41 = (k == 17u);
    } else {
        local_41 = true;
    }
    bool _e103 = local_41;
    if (!(_e103)) {
        local_42 = (k == 19u);
    } else {
        local_42 = true;
    }
    bool _e110 = local_42;
    if (!(_e110)) {
        local_43 = (k == 20u);
    } else {
        local_43 = true;
    }
    bool _e117 = local_43;
    if (_e117) {
        vec3 _e118 = complexion(id_4);
        return _e118;
    }
    if ((k == 1u)) {
        bool _e121 = blonde(id_4);
        if (_e121) {
            return vec3(0.113, 0.633, 0.614);
        }
        switch(id_4) {
            case 1u: {
                return vec3(0.169, 0.635, 0.59);
            }
            case 2u: {
                return vec3(0.895, 0.924, 0.786);
            }
            case 3u: {
                return vec3(0.943, 0.425, 0.153);
            }
            case 4u: {
                return vec3(0.873, 0.261, 0.153);
            }
            case 5u: {
                return vec3(0.994, 0.725, 0.152);
            }
            case 6u: {
                return vec3(0.129, 0.527, 0.509);
            }
            case 7u: {
                return vec3(0.921, 0.335, 0.135);
            }
            default: {
                return vec3(0.137, 0.581, 0.527);
            }
        }
    }
    if ((k == 2u)) {
        bool _e160 = curls(id_4);
        if (_e160) {
            return vec3(0.236, 0.237, 0.299);
        }
        bool _e165 = chestnut(id_4);
        if (_e165) {
            return vec3(0.889, 0.807, 0.658);
        }
        bool _e170 = blonde(id_4);
        if (_e170) {
            return vec3(0.173, 0.222, 0.309);
        }
        if (!((id_4 == 3u))) {
            local_44 = (id_4 == 1u);
        } else {
            local_44 = true;
        }
        bool _e183 = local_44;
        if (_e183) {
            return vec3(0.921, 0.823, 0.626);
        }
        if (!((id_4 == 0u))) {
            local_45 = (id_4 == 7u);
        } else {
            local_45 = true;
        }
        bool _e196 = local_45;
        if (_e196) {
            return tan_;
        }
        return denim;
    }
    if (!((k == 3u))) {
        local_46 = (k == 6u);
    } else {
        local_46 = true;
    }
    bool _e205 = local_46;
    if (!(_e205)) {
        local_47 = (k == 10u);
    } else {
        local_47 = true;
    }
    bool _e212 = local_47;
    if (_e212) {
        return cream;
    }
    if ((k == 5u)) {
        return vec3(1.0, 0.73, 0.16);
    }
    if ((k == 31u)) {
        return vec3(0.068, 0.584, 0.546);
    }
    if ((k == 15u)) {
        if (!((id_4 == 4u))) {
            local_48 = (id_4 == 6u);
        } else {
            local_48 = true;
        }
        bool _e239 = local_48;
        return (_e239 ? sneaker : vec3(0.984, 0.748, 0.204));
    }
    if (!((id_4 == 2u))) {
        local_49 = (id_4 == 7u);
    } else {
        local_49 = true;
    }
    bool _e253 = local_49;
    if (!(_e253)) {
        local_50 = (id_4 == 1u);
    } else {
        local_50 = true;
    }
    bool _e260 = local_50;
    return (_e260 ? vec3(0.141, 0.229, 0.329) : sneaker);
}

vec3 satchel(uint k_1, uint id_5, vec3 q_1, vec2 uv_1) {
    vec3 shell = vec3(0.934, 0.276, 0.189);
    vec3 lining = vec3(0.656, 0.158, 0.143);
    vec3 trim = vec3(0.24, 0.193, 0.211);
    vec3 base = vec3(0.0);
    bool local_51 = false;
    bool local_52 = false;
    bool local_53 = false;
    bool local_54 = false;
    bool local_55 = false;
    bool local_56 = false;
    bool local_57 = false;
    vec3 col = vec3(0.0);
    bool local_58 = false;
    bool local_59 = false;
    bool local_60 = false;
    bool local_61 = false;
    bool local_62 = false;
    bool local_63 = false;
    vec3 canvas = vec3(1.0, 0.92, 0.694);
    vec3 binding = vec3(0.126, 0.112, 0.146);
    vec3 brass = vec3(1.0, 0.776, 0.322);
    switch(id_5) {
        case 1u:
        case 3u: {
            shell = vec3(0.106, 0.58, 0.532);
            lining = vec3(0.071, 0.398, 0.398);
            trim = vec3(0.117, 0.228, 0.291);
            break;
        }
        case 4u:
        case 6u: {
            shell = vec3(0.296, 0.335, 0.643);
            lining = vec3(0.195, 0.233, 0.477);
            trim = vec3(0.1, 0.164, 0.26);
            break;
        }
        case 2u:
        case 5u: {
            shell = vec3(0.92, 0.589, 0.12);
            lining = vec3(0.802, 0.351, 0.107);
            trim = vec3(0.289, 0.196, 0.135);
            break;
        }
        case 7u: {
            shell = vec3(0.719, 0.303, 0.566);
            lining = vec3(0.49, 0.2, 0.394);
            trim = vec3(0.219, 0.112, 0.276);
            break;
        }
        default: {
            break;
        }
    }
    float side = abs(q_1.z);
    float y = ((q_1.y + (0.013 * (1.0 - ((q_1.z * q_1.z) * 16.0)))) - (0.042 * q_1.z));
    float stitch = (1.0 - smoothstep(0.46, 0.64, fract((q_1.z * 38.0))));
    if ((k_1 == 32u)) {
        vec3 _e107 = lining;
        vec3 _e108 = shell;
        base = mix(_e107, _e108, smoothstep(1.348, 1.364, y));
        if ((abs((y - 1.369)) < 0.005)) {
            vec3 _e119 = base;
            base = mix(_e119, canvas, (0.62 * stitch));
        }
        if ((q_1.x < -0.364)) {
            local_51 = (side < 0.233);
        } else {
            local_51 = false;
        }
        bool _e131 = local_51;
        if (_e131) {
            float seam = abs((side - (0.211 - (0.86 * max(0.0, (y - 1.727))))));
            vec3 _e142 = base;
            base = (_e142 * (1.0 - (0.37 * (1.0 - smoothstep(0.002, 0.009, seam)))));
            vec2 v = vec2(q_1.z, ((y - 1.812) + (q_1.z * 0.055)));
            vec2 d_1 = (abs(v) - vec2(0.067, 0.032));
            float r = (length(max(d_1, vec2(0.0))) + min(0.0, max(d_1.x, d_1.y)));
            if ((r < 0.02)) {
                vec3 _e178 = trim;
                base = ((r < 0.012) ? canvas : _e178);
                if ((r < 0.004)) {
                    vec3 blue = vec3(0.131, 0.319, 0.424);
                    if (!((id_5 == 3u))) {
                        local_52 = (id_5 == 1u);
                    } else {
                        local_52 = true;
                    }
                    bool _e196 = local_52;
                    if (_e196) {
                        float stripe = abs((v.y + (v.x * 0.26)));
                        base = ((stripe < 0.012) ? brass : blue);
                        if ((stripe < 0.005)) {
                            base = canvas;
                        }
                    } else {
                        if (!((id_5 == 4u))) {
                            local_53 = (id_5 == 6u);
                        } else {
                            local_53 = true;
                        }
                        bool _e216 = local_53;
                        if (_e216) {
                            float face = length(v);
                            if ((face < 0.034)) {
                                base = brass;
                            }
                            if (!((length(vec2((abs(v.x) - 0.013), (v.y - 0.009))) < 0.006))) {
                                if ((face > 0.017)) {
                                    local_55 = (face < 0.024);
                                } else {
                                    local_55 = false;
                                }
                                bool _e241 = local_55;
                                if (_e241) {
                                    local_56 = (v.y < -0.008);
                                } else {
                                    local_56 = false;
                                }
                                bool _e248 = local_56;
                                local_54 = _e248;
                            } else {
                                local_54 = true;
                            }
                            bool _e250 = local_54;
                            if (_e250) {
                                base = binding;
                            }
                        } else {
                            base = blue;
                            if ((distance(v, vec2(0.034, 0.013)) < 0.014)) {
                                base = brass;
                            }
                            if ((v.y < max((0.025 - (1.26 * abs((v.x + 0.018)))), (0.002 - (1.15 * abs((v.x - 0.028))))))) {
                                base = canvas;
                            }
                        }
                    }
                }
            }
        }
        vec3 _e276 = base;
        return _e276;
    }
    if ((k_1 == 33u)) {
        vec3 _e279 = lining;
        vec3 _e280 = shell;
        if (!((id_5 == 3u))) {
            local_57 = (id_5 == 4u);
        } else {
            local_57 = true;
        }
        bool _e289 = local_57;
        col = (_e289 ? _e280 : _e279);
        if ((y > 1.564)) {
            vec3 _e294 = shell;
            col = _e294;
        }
        if ((abs((y - 1.544)) < 0.009)) {
            col = binding;
        }
        if (!((abs((y - 1.576)) < 0.0045))) {
            local_58 = (abs((y - 1.376)) < 0.004);
        } else {
            local_58 = true;
        }
        bool _e314 = local_58;
        if (_e314) {
            vec3 _e315 = col;
            col = mix(_e315, canvas, (0.58 * stitch));
        }
        if ((q_1.x < -0.516)) {
            local_59 = (q_1.z > 0.067);
        } else {
            local_59 = false;
        }
        bool _e328 = local_59;
        if (_e328) {
            local_60 = (q_1.z < 0.168);
        } else {
            local_60 = false;
        }
        bool _e335 = local_60;
        if (_e335) {
            local_61 = (abs((y - 1.43)) < 0.018);
        } else {
            local_61 = false;
        }
        bool _e344 = local_61;
        if (_e344) {
            col = ((id_5 == 4u) ? brass : canvas);
            if ((abs((y - 1.43)) < 0.006)) {
                local_62 = (q_1.z < 0.143);
            } else {
                local_62 = false;
            }
            bool _e359 = local_62;
            if (_e359) {
                vec3 _e360 = trim;
                col = _e360;
            }
        }
        vec3 _e361 = col;
        return _e361;
    }
    if ((k_1 == 34u)) {
        vec3 _e364 = trim;
        vec3 _e365 = shell;
        return ((abs(uv_1.x) < 0.57) ? _e365 : _e364);
    }
    if ((k_1 == 35u)) {
        if ((abs(uv_1.x) < 0.27)) {
            local_63 = (fract((uv_1.y * 61.0)) > 0.45);
        } else {
            local_63 = false;
        }
        bool _e386 = local_63;
        return (_e386 ? brass : binding);
    }
    if ((k_1 == 36u)) {
        vec3 _e390 = trim;
        return _e390;
    }
    if ((k_1 == 37u)) {
        return brass;
    }
    if ((k_1 == 38u)) {
        return ((uv_1.y > 0.78) ? canvas : brass);
    }
    vec3 _e399 = lining;
    vec3 _e400 = trim;
    return (((q_1.y + (0.15 * (q_1.x + 0.334))) > 1.507) ? _e400 : _e399);
}

vec3 schoolClothes(vec3 tone_1, uint k_2, uint id_6, vec3 q_2, vec2 uv_2) {
    bool local_64 = false;
    bool local_65 = false;
    bool local_66 = false;
    bool local_67 = false;
    bool local_68 = false;
    bool local_69 = false;
    vec3 denim_1 = vec3(0.134, 0.253, 0.328);
    vec3 cream_1 = vec3(1.0, 0.964, 0.832);
    vec3 coral = vec3(0.912, 0.247, 0.166);
    if ((k_2 == 1u)) {
        vec3 shirt = ((id_6 == 4u) ? vec3(1.0, 0.722, 0.148) : coral);
        vec3 trim_1 = ((id_6 == 0u) ? denim_1 : cream_1);
        if ((id_6 != 0u)) {
            local_64 = (uv_2.x > ((id_6 == 4u) ? 0.926 : 0.818));
        } else {
            local_64 = false;
        }
        bool _e41 = local_64;
        if (_e41) {
            local_65 = (uv_2.x < 1.01);
        } else {
            local_65 = false;
        }
        bool band = local_65;
        if ((uv_2.y < -0.15)) {
            local_66 = (uv_2.x == 0.0);
        } else {
            local_66 = false;
        }
        bool _e58 = local_66;
        if (!(_e58)) {
            local_67 = band;
        } else {
            local_67 = true;
        }
        bool _e63 = local_67;
        if (_e63) {
            return trim_1;
        }
        return ((id_6 == 0u) ? cream_1 : shirt);
    }
    if ((k_2 == 2u)) {
        return ((id_6 == 3u) ? vec3(0.737, 0.628, 0.418) : denim_1);
    }
    if ((k_2 == 3u)) {
        local_68 = (q_2.y > 0.23);
    } else {
        local_68 = false;
    }
    bool _e84 = local_68;
    if (_e84) {
        local_69 = (q_2.y < 0.256);
    } else {
        local_69 = false;
    }
    bool _e91 = local_69;
    if (_e91) {
        return ((id_6 == 0u) ? coral : denim_1);
    }
    if ((k_2 == 4u)) {
        return ((id_6 == 4u) ? coral : cream_1);
    }
    if ((k_2 == 15u)) {
        return ((id_6 == 4u) ? denim_1 : coral);
    }
    return tone_1;
}

float stroke(vec2 p_4, vec2 src, vec2 end, float width, float curve) {
    bool local_70 = false;
    vec2 d_2 = (end - src);
    float t_1 = clamp((dot((p_4 - src), d_2) / dot(d_2, d_2)), 0.0, 1.0);
    float w = ((4.0 * t_1) * (1.0 - t_1));
    float v_1 = abs((dot((p_4 - src), normalize(vec2(-(d_2.y), d_2.x))) - ((curve * w) * sign(d_2.x))));
    float _e40 = _group_0_binding_0_fs.projection.y;
    float _e44 = _group_0_binding_0_fs.projection.z;
    float h = (((width * w) * (1.34 - (0.8 * t_1))) * mix(1.0, 0.686, smoothstep(0.258, 0.585, (_e40 / _e44))));
    if (!((t_1 <= 0.0))) {
        local_70 = (t_1 >= 1.0);
    } else {
        local_70 = true;
    }
    bool _e61 = local_70;
    if (_e61) {
        return 0.0;
    }
    return (1.0 - smoothstep(0.0, 0.0025, max((v_1 - h), 0.0)));
}

vec3 walkLight(vec3 tone_2, vec3 p_5, vec3 q_3, vec3 n_1, vec3 view, uint k_3, float moon_2) {
    bool local_71 = false;
    bool local_72 = false;
    bool local_73 = false;
    bool local_74 = false;
    vec3 col_1 = vec3(0.0);
    bool local_75 = false;
    bool local_76 = false;
    bool local_77 = false;
    if (!((k_3 == 7u))) {
        local_71 = (k_3 == 18u);
    } else {
        local_71 = true;
    }
    bool hair = local_71;
    if (!((k_3 == 0u))) {
        local_72 = (k_3 == 14u);
    } else {
        local_72 = true;
    }
    bool _e24 = local_72;
    if (!(_e24)) {
        local_73 = (k_3 == 17u);
    } else {
        local_73 = true;
    }
    bool _e31 = local_73;
    if (!(_e31)) {
        local_74 = (k_3 == 20u);
    } else {
        local_74 = true;
    }
    bool skin = local_74;
    float theta = ((p_5.x + (0.87 * p_5.y)) * 0.20943952);
    vec2 mask_1 = (vec2(sin(theta), cos(theta)) * (((4.774648 + p_5.z) + 18.38) - (0.45 * p_5.y)));
    float _e64 = _group_0_binding_0_fs.frame.x;
    float _e72 = leafMass(((mask_1 * 1.15) + vec2((sin((_e64 * 0.92)) * 0.06))));
    float window = smoothstep(0.32, 0.71, _e72);
    float facing = max(0.0, dot(n_1, view));
    float brush = ((0.024 * sin(((q_3.z * 57.0) + (q_3.y * 83.0)))) + (0.029 * sin(((q_3.x * 93.0) - (q_3.y * 44.0)))));
    float flick = (brush * (skin ? 0.23 : 1.0));
    float light = (dot(n_1, vec3(-0.59455544, 0.7317605, 0.33321238)) + flick);
    float sky_1 = dot(n_1, vec3(0.30006838, 0.85624605, 0.42047796));
    float skyPlane = smoothstep(0.239, 0.334, (sky_1 + flick));
    vec3 shade_1 = ((tone_2 * vec3(0.594, 0.574, 0.684)) + vec3(0.025, 0.028, 0.065));
    vec3 reflected = ((tone_2 * vec3(0.849, 0.84, 0.866)) + vec3(0.039, 0.033, 0.04));
    col_1 = mix(shade_1, reflected, skyPlane);
    vec3 warm = ((tone_2 * vec3(1.014, 0.963, 0.853)) + vec3(0.126, 0.076, 0.025));
    float fill = smoothstep(0.255, 0.309, (light + (0.12 * window)));
    vec3 _e157 = col_1;
    col_1 = mix(_e157, warm, (fill * (0.61 + (0.39 * window))));
    if (skin) {
        col_1 = mix(((tone_2 * vec3(0.794, 0.62, 0.573)) + vec3(0.031, 0.013, 0.038)), ((tone_2 * vec3(1.037, 0.952, 0.812)) + vec3(0.036, 0.014, 0.04)), smoothstep(0.08, 0.158, light));
    }
    if (hair) {
        float crest = smoothstep(2.375, 2.495, ((q_3.y - (0.14 * q_3.x)) + (0.073 * q_3.z)));
        float lock = (((skyPlane * 0.163) + (0.49 * crest)) + (0.36 * fill));
        col_1 = mix(((tone_2 * vec3(0.56, 0.53, 0.72)) + vec3(0.026, 0.013, 0.036)), ((tone_2 * vec3(1.21, 0.99, 0.777)) + vec3(0.12, 0.06, 0.016)), lock);
    }
    vec3 _e229 = col_1;
    col_1 = (_e229 * mix(vec3(1.0), vec3(0.643, 0.822, 1.12), moon_2));
    vec3 amber = mix(vec3(1.0, 0.786, 0.408), vec3(0.415, 0.881, 1.0), moon_2);
    vec3 beam = mix(vec3(1.0, 0.964, 0.746), vec3(0.801, 0.986, 1.0), moon_2);
    float angle = (((1.0 - facing) + (0.204 * light)) + flick);
    float rim = (smoothstep(0.562, 0.628, angle) * smoothstep(0.157, 0.238, light));
    float hot = (smoothstep(0.79, 0.862, angle) * smoothstep(0.382, 0.45, light));
    float bounced = (smoothstep(0.713, 0.781, sky_1) * smoothstep(0.598, 0.672, (1.0 - facing)));
    float strength = ((hair ? 0.63 : 0.85) * (0.71 + (0.29 * window)));
    vec3 _e293 = col_1;
    col_1 = mix(_e293, amber, (max(rim, (bounced * 0.66)) * strength));
    vec3 _e299 = col_1;
    col_1 = mix(_e299, beam, (hot * (0.74 + (0.26 * window))));
    if ((k_3 == 32u)) {
        float hem = (q_3.y - (0.059 * q_3.z));
        float near = (1.0 - smoothstep(0.151, 0.227, abs(q_3.z)));
        if ((q_3.x < -0.387)) {
            local_75 = (hem < 1.647);
        } else {
            local_75 = false;
        }
        bool _e328 = local_75;
        if (_e328) {
            vec3 _e329 = col_1;
            col_1 = (_e329 * (1.0 - (0.29 * near)));
        }
        float _e344 = stroke(q_3.zy, vec2(0.213, 1.707), vec2(0.083, 1.772), 0.009, -0.013);
        vec3 _e345 = col_1;
        col_1 = mix(_e345, amber, (_e344 * 0.36));
    }
    if ((k_3 == 33u)) {
        local_76 = (abs(((q_3.y - (0.067 * q_3.z)) - 1.518)) < 0.012);
    } else {
        local_76 = false;
    }
    bool _e364 = local_76;
    if (_e364) {
        vec3 _e365 = col_1;
        col_1 = (_e365 * 0.732);
    }
    if (!((k_3 == 37u))) {
        local_77 = (k_3 == 38u);
    } else {
        local_77 = true;
    }
    bool _e376 = local_77;
    if (_e376) {
        vec3 _e377 = col_1;
        col_1 = mix(_e377, beam, (skyPlane * 0.64));
    }
    vec3 _e381 = col_1;
    return _e381;
}

float creases(vec3 q_4, uint k_4, vec2 uv_3) {
    float a_1 = 0.0;
    bool local_78 = false;
    bool local_79 = false;
    bool local_80 = false;
    bool local_81 = false;
    vec2 front = vec2(q_4.z, q_4.y);
    vec2 v_2 = vec2(abs(q_4.z), q_4.y);
    vec2 side_1 = vec2(q_4.x, q_4.y);
    if ((k_4 == 1u)) {
        if ((uv_3.x > 0.26)) {
            float _e20 = a_1;
            float _e29 = stroke(side_1, vec2(-0.121, 1.803), vec2(0.053, 1.872), 0.006, -0.018);
            a_1 = (_e20 + _e29);
            float _e31 = a_1;
            float _e40 = stroke(side_1, vec2(0.123, 1.921), vec2(0.015, 1.902), 0.004, 0.012);
            a_1 = (_e31 + _e40);
            if ((uv_3.x > 0.92)) {
                local_78 = (uv_3.x < 0.94);
            } else {
                local_78 = false;
            }
            bool _e51 = local_78;
            if (_e51) {
                float _e52 = a_1;
                a_1 = (_e52 + 0.32);
            }
        } else {
            float _e55 = a_1;
            float _e64 = stroke(front, vec2(0.253, 1.768), vec2(0.167, 1.624), 0.007, -0.016);
            a_1 = (_e55 + _e64);
            float _e66 = a_1;
            float _e75 = stroke(front, vec2(-0.236, 1.782), vec2(-0.106, 1.688), 0.006, -0.008);
            a_1 = (_e66 + _e75);
            float _e77 = a_1;
            float _e86 = stroke(front, vec2(-0.265, 1.529), vec2(0.131, 1.373), 0.012, -0.022);
            a_1 = (_e77 + _e86);
            float _e88 = a_1;
            float _e97 = stroke(front, vec2(0.251, 1.411), vec2(0.041, 1.435), 0.009, 0.008);
            a_1 = (_e88 + _e97);
            float _e99 = a_1;
            float _e108 = stroke(v_2, vec2(0.224, 1.302), vec2(0.039, 1.344), 0.006, 0.015);
            a_1 = (_e99 + _e108);
            if ((uv_3.x == 0.0)) {
                local_79 = (uv_3.y < -0.18);
            } else {
                local_79 = false;
            }
            bool _e119 = local_79;
            if (_e119) {
                float _e120 = a_1;
                a_1 = (_e120 + 0.41);
            }
            if ((q_4.y < ((1.298 + (0.017 * sin((q_4.z * 9.0)))) + (0.047 * q_4.x)))) {
                float _e137 = a_1;
                a_1 = (_e137 + 0.59);
            }
        }
    } else {
        if ((k_4 == 2u)) {
            float _e145 = _group_0_binding_0_fs.light.w;
            if ((_e145 < -2.5)) {
                local_80 = (q_4.x < 0.0);
            } else {
                local_80 = false;
            }
            bool _e154 = local_80;
            if (_e154) {
                float level = ((q_4.z > 0.0) ? 0.023 : 0.0);
                float _e161 = a_1;
                float _e172 = stroke(v_2, vec2(0.091, (1.082 + level)), vec2(0.239, (1.044 + level)), 0.006, -0.01);
                a_1 = (_e161 + (0.68 * _e172));
            } else {
                float _e176 = a_1;
                float _e185 = stroke(v_2, vec2(0.024, 1.15), vec2(0.224, 1.057), 0.008, -0.018);
                a_1 = (_e176 + _e185);
            }
            float _e187 = a_1;
            float _e196 = stroke(v_2, vec2(0.232, 1.267), vec2(0.11, 1.218), 0.006, -0.011);
            a_1 = (_e187 + _e196);
            float _e198 = a_1;
            float _e207 = stroke(v_2, vec2(0.28, 0.951), vec2(0.135, 0.878), 0.005, 0.013);
            a_1 = (_e198 + _e207);
            if ((q_4.y > 0.845)) {
                local_81 = (q_4.y < 0.851);
            } else {
                local_81 = false;
            }
            bool _e218 = local_81;
            if (_e218) {
                float _e219 = a_1;
                a_1 = (_e219 + 0.53);
            }
        } else {
            if ((k_4 == 32u)) {
                if ((q_4.x < -0.369)) {
                    float _e227 = a_1;
                    float _e236 = stroke(front, vec2(0.229, 1.697), vec2(0.072, 1.765), 0.009, -0.013);
                    a_1 = (_e227 + _e236);
                    float _e238 = a_1;
                    float _e247 = stroke(front, vec2(0.202, 1.677), vec2(0.119, 1.723), 0.004, -0.004);
                    a_1 = (_e238 + _e247);
                    float _e249 = a_1;
                    float _e258 = stroke(front, vec2(-0.186, 1.674), vec2(0.111, 1.645), 0.007, -0.023);
                    a_1 = (_e249 + _e258);
                    float _e260 = a_1;
                    float _e269 = stroke(front, vec2(-0.152, 1.899), vec2(-0.034, 1.875), 0.006, -0.011);
                    a_1 = (_e260 + _e269);
                    float _e271 = a_1;
                    float _e280 = stroke(front, vec2(0.183, 1.884), vec2(0.131, 1.832), 0.005, -0.004);
                    a_1 = (_e271 + _e280);
                } else {
                    float _e282 = a_1;
                    float _e291 = stroke(side_1, vec2(-0.223, 1.594), vec2(-0.307, 1.681), 0.009, -0.008);
                    a_1 = (_e282 + _e291);
                    float _e293 = a_1;
                    float _e302 = stroke(side_1, vec2(-0.391, 1.586), vec2(-0.261, 1.614), 0.006, 0.008);
                    a_1 = (_e293 + _e302);
                }
            } else {
                if ((k_4 == 33u)) {
                    float _e306 = a_1;
                    float _e315 = stroke(front, vec2(0.223, 1.509), vec2(0.067, 1.481), 0.007, 0.004);
                    a_1 = (_e306 + _e315);
                    float _e317 = a_1;
                    float _e326 = stroke(front, vec2(-0.183, 1.408), vec2(-0.03, 1.443), 0.009, 0.013);
                    a_1 = (_e317 + _e326);
                    float _e328 = a_1;
                    float _e337 = stroke(front, vec2(-0.193, 1.422), vec2(-0.098, 1.458), 0.004, 0.002);
                    a_1 = (_e328 + _e337);
                }
            }
        }
    }
    float _e339 = a_1;
    return min(1.0, _e339);
}

vec3 expression(vec3 color_1, vec3 q_5, uint k_5, uint id_7, float sky) {
    bool local_82 = false;
    bool local_83 = false;
    bool local_84 = false;
    bool local_85 = false;
    bool local_86 = false;
    bool local_87 = false;
    bool local_88 = false;
    bool local_89 = false;
    bool local_90 = false;
    bool local_91 = false;
    bool local_92 = false;
    bool local_93 = false;
    bool local_94 = false;
    bool local_95 = false;
    bool local_96 = false;
    bool local_97 = false;
    bool local_98 = false;
    bool local_99 = false;
    bool local_100 = false;
    bool local_101 = false;
    bool local_102 = false;
    bool local_103 = false;
    bool local_104 = false;
    vec3 iris = vec3(0.0);
    bool local_105 = false;
    bool local_106 = false;
    bool local_107 = false;
    bool local_108 = false;
    bool local_109 = false;
    bool local_110 = false;
    bool local_111 = false;
    bool local_112 = false;
    bool local_113 = false;
    bool local_114 = false;
    bool local_115 = false;
    bool local_116 = false;
    bool local_117 = false;
    bool local_118 = false;
    float h_1 = ((q_5.y - 2.155) * 1000.0);
    float x = (abs(q_5.z) * 1000.0);
    float focus = _group_0_binding_1_fs.joint[min(((id_7 * 15u) + 14u), 119u)][0][1];
    float run = _group_0_binding_1_fs.joint[min(((id_7 * 15u) + 14u), 119u)][0][0];
    vec3 ink = vec3(0.157, 0.084, 0.068);
    vec3 warm_1 = vec3(0.557, 0.207, 0.126);
    if ((k_5 == 20u)) {
        return ((h_1 < 96.0) ? (color_1 * vec3(0.784, 0.589, 0.552)) : color_1);
    }
    if ((k_5 == 14u)) {
        return (color_1 * vec3(0.928, 0.775, 0.725));
    }
    if ((k_5 == 19u)) {
        return (warm_1 * 0.69);
    }
    if (!((q_5.x < 0.026))) {
        local_82 = (h_1 > 234.0);
    } else {
        local_82 = true;
    }
    bool _e75 = local_82;
    if (_e75) {
        return color_1;
    }
    float _e79 = _group_0_binding_0_fs.light.w;
    if ((_e79 >= -2.5)) {
        float _e94 = _group_0_binding_1_fs.joint[min(((id_7 * 15u) + 14u), 119u)][3][3];
        local_83 = (_e94 < -0.5);
    } else {
        local_83 = false;
    }
    bool _e98 = local_83;
    if (_e98) {
        if ((x > 24.0)) {
            local_84 = (x < 96.0);
        } else {
            local_84 = false;
        }
        bool _e106 = local_84;
        if (_e106) {
            local_85 = (abs(((h_1 - 174.0) + ((x - 49.0) * 0.36))) < 4.5);
        } else {
            local_85 = false;
        }
        bool _e120 = local_85;
        if (_e120) {
            return ink;
        }
        if ((x > 25.0)) {
            local_86 = (x < 85.0);
        } else {
            local_86 = false;
        }
        bool _e128 = local_86;
        if (_e128) {
            local_87 = (abs((abs((h_1 - 132.0)) - ((x - 25.0) * 0.3))) < 4.5);
        } else {
            local_87 = false;
        }
        bool _e143 = local_87;
        if (_e143) {
            return ink;
        }
        if ((x < 45.0)) {
            local_88 = (abs(((h_1 - 73.0) + ((0.008 * x) * x))) < (5.0 + (12.0 * (1.0 - (x / 45.0)))));
        } else {
            local_88 = false;
        }
        bool _e165 = local_88;
        if (_e165) {
            return ink;
        }
        return color_1;
    }
    float _e169 = _group_0_binding_0_fs.light.w;
    if ((_e169 >= -2.5)) {
        float _e184 = _group_0_binding_1_fs.joint[min(((id_7 * 15u) + 14u), 119u)][3][3];
        local_89 = (_e184 > 0.5);
    } else {
        local_89 = false;
    }
    bool _e188 = local_89;
    if (_e188) {
        float shade_2 = (1.0 - smoothstep(111.0, 195.0, h_1));
        vec3 skin_1 = mix((color_1 * vec3(0.45, 0.54, 0.78)), color_1, shade_2);
        if ((x > 25.0)) {
            local_90 = (x < 96.0);
        } else {
            local_90 = false;
        }
        bool _e207 = local_90;
        if (_e207) {
            local_91 = (abs(((h_1 - 179.0) + ((x - 49.0) * 0.43))) < 5.0);
        } else {
            local_91 = false;
        }
        bool _e221 = local_91;
        if (_e221) {
            return ink;
        }
        if ((x > 26.0)) {
            local_92 = (x < 88.0);
        } else {
            local_92 = false;
        }
        bool _e229 = local_92;
        if (_e229) {
            local_93 = (abs((abs((h_1 - 133.0)) - ((x - 26.0) * 0.32))) < 5.0);
        } else {
            local_93 = false;
        }
        bool _e244 = local_93;
        if (_e244) {
            return ink;
        }
        if ((h_1 < 126.0)) {
            local_94 = (h_1 > 43.0);
        } else {
            local_94 = false;
        }
        bool _e252 = local_94;
        if (_e252) {
            local_95 = (abs(((x - 68.0) - ((126.0 - h_1) * 0.083))) < 10.0);
        } else {
            local_95 = false;
        }
        bool _e266 = local_95;
        if (_e266) {
            return ((x < 69.0) ? vec3(0.98, 1.0, 1.0) : vec3(0.43, 0.82, 0.99));
        }
        if ((x < 46.0)) {
            local_96 = (abs(((h_1 - 64.0) + ((0.008 * x) * x))) < (6.0 + (10.0 * (1.0 - (x / 46.0)))));
        } else {
            local_96 = false;
        }
        bool _e299 = local_96;
        if (_e299) {
            return ink;
        }
        return skin_1;
    }
    vec3 c = mix(color_1, (color_1 * vec3(0.87, 0.718, 0.66)), smoothstep(191.0, 206.0, h_1));
    float u = ((x - 55.0) / 32.0);
    float arch = (1.0 - (u * u));
    float _e319 = _group_0_binding_0_fs.frame.x;
    float beat = fract(((_e319 * 0.279) + (float(id_7) * 0.37)));
    vec4 _e336 = _group_0_binding_1_fs.joint[min(((id_7 * 15u) + 14u), 119u)][2];
    float _e343 = _group_0_binding_0_fs.light.w;
    vec3 feeling = ((_e343 < -2.5) ? vec3(0.0) : _e336.xyz);
    float joy = feeling.x;
    float shout = max(feeling.y, 0.0);
    float dismay = max(-(feeling.y), 0.0);
    float _e368 = _group_0_binding_0_fs.light.w;
    float shut = ((_e368 == -2.0) ? 0.0 : max(feeling.z, (1.0 - smoothstep(0.003, 0.022, abs((beat - 0.661))))));
    float brow = ((((((177.0 + (0.316 * (x - 29.0))) - (max((x - 70.0), 0.0) * 0.723)) + (3.0 * arch)) - (focus * 9.0)) + (joy * (7.0 - (0.18 * (x - 29.0))))) + (dismay * (9.0 - (0.54 * (x - 29.0)))));
    float thick = (smoothstep(12.0, 39.0, x) * (1.0 - smoothstep(61.0, 98.0, x)));
    if ((abs((brow - h_1)) < (5.25 * thick))) {
        bool _e426 = blonde(id_7);
        if (!(_e426)) {
            bool _e430 = curls(id_7);
            local_97 = _e430;
        } else {
            local_97 = true;
        }
        bool _e432 = local_97;
        return (_e432 ? vec3(0.374, 0.252, 0.184) : ink);
    }
    float y_1 = (138.0 + (0.122 * (x - 55.0)));
    float lower = (((y_1 - (13.0 * arch)) + ((joy * arch) * 8.0)) + ((feeling.z * arch) * 17.0));
    float upper = mix((y_1 + (23.8 * arch)), lower, shut);
    if ((arch > 0.0)) {
        if ((feeling.z > 0.84)) {
            local_98 = (abs((h_1 - lower)) < (4.0 + (1.3 * arch)));
        } else {
            local_98 = false;
        }
        bool _e471 = local_98;
        if (_e471) {
            return ink;
        }
        bool _e478 = blonde(id_7);
        if (!(_e478)) {
            bool _e482 = curls(id_7);
            local_99 = _e482;
        } else {
            local_99 = true;
        }
        bool _e484 = local_99;
        if (!(_e484)) {
            bool _e488 = chestnut(id_7);
            local_100 = _e488;
        } else {
            local_100 = true;
        }
        bool _e490 = local_100;
        if ((abs((h_1 - upper)) < ((2.5 + (1.3 * arch)) + (_e490 ? 1.4 : 0.0)))) {
            return ink;
        }
        if ((h_1 > lower)) {
            local_101 = (h_1 < upper);
        } else {
            local_101 = false;
        }
        bool _e501 = local_101;
        if (_e501) {
            float _e517 = _group_0_binding_0_fs.light.w;
            vec2 v_3 = (vec2((x - 53.0), ((h_1 - 145.0) * 0.831)) + ((_e517 == -2.0) ? vec2(5.5, -2.0) : vec2(0.0)));
            if ((distance(v_3, vec2((5.0 * sign(q_5.z)), 4.0)) < 3.69)) {
                return vec3(1.0, 0.989, 0.898);
            }
            bool _e535 = blonde(id_7);
            if (!(_e535)) {
                bool _e539 = curls(id_7);
                local_102 = _e539;
            } else {
                local_102 = true;
            }
            bool _e541 = local_102;
            if (!(_e541)) {
                bool _e545 = chestnut(id_7);
                local_103 = _e545;
            } else {
                local_103 = true;
            }
            bool _e547 = local_103;
            if (_e547) {
                local_104 = (length(v_3) < 16.0);
            } else {
                local_104 = false;
            }
            bool _e554 = local_104;
            if (_e554) {
                float pupil = length((v_3 - vec2(0.0, 2.0)));
                float light_1 = smoothstep(-1.0, 12.0, -(v_3.y));
                iris = mix(vec3(0.069, 0.25, 0.524), vec3(0.281, 0.821, 1.0), light_1);
                bool _e575 = curls(id_7);
                if (_e575) {
                    iris = mix(vec3(0.143, 0.279, 0.242), vec3(0.679, 0.775, 0.342), light_1);
                }
                bool _e585 = chestnut(id_7);
                if (_e585) {
                    iris = mix(vec3(0.306, 0.135, 0.094), vec3(0.871, 0.463, 0.186), light_1);
                }
                vec3 _e595 = iris;
                bool _e600 = blonde(id_7);
                if (!((pupil < 7.1))) {
                    local_105 = (length(v_3) > 14.6);
                } else {
                    local_105 = true;
                }
                bool _e611 = local_105;
                return (_e611 ? (_e600 ? vec3(0.041, 0.105, 0.198) : ink) : _e595);
            }
            if ((length(v_3) < 14.0)) {
                if (!((id_7 == 0u))) {
                    local_106 = (id_7 == 3u);
                } else {
                    local_106 = true;
                }
                bool _e632 = local_106;
                vec3 amber_1 = (_e632 ? vec3(0.147, 0.295, 0.261) : vec3(0.347, 0.196, 0.121));
                return ((v_3.y < -4.0) ? amber_1 : (ink * 0.68));
            }
            return mix(vec3(0.794, 0.696, 0.566), vec3(1.0, 0.97, 0.879), sky);
        }
        if ((abs((h_1 - lower)) < (1.1 * arch))) {
            return (warm_1 * 0.561);
        }
    }
    if ((x > 74.0)) {
        local_107 = (x < 93.0);
    } else {
        local_107 = false;
    }
    bool _e663 = local_107;
    if (_e663) {
        local_108 = (h_1 > 106.0);
    } else {
        local_108 = false;
    }
    bool _e669 = local_108;
    if (_e669) {
        local_109 = (h_1 < 115.0);
    } else {
        local_109 = false;
    }
    bool _e675 = local_109;
    if (_e675) {
        local_110 = (fract(((x - (0.53 * h_1)) * 0.161)) < 0.238);
    } else {
        local_110 = false;
    }
    bool _e687 = local_110;
    if (_e687) {
        return (c * vec3(0.923, 0.737, 0.71));
    }
    if ((x > 10.0)) {
        local_111 = (x < 19.0);
    } else {
        local_111 = false;
    }
    bool _e700 = local_111;
    if (_e700) {
        local_112 = (abs(((h_1 - 88.0) - ((x - 10.0) * 0.24))) < 1.28);
    } else {
        local_112 = false;
    }
    bool _e714 = local_112;
    if (_e714) {
        return (warm_1 * 0.657);
    }
    bool _e717 = curls(id_7);
    if (_e717) {
        local_113 = (h_1 < 119.0);
    } else {
        local_113 = false;
    }
    bool _e723 = local_113;
    if (_e723) {
        local_114 = (x > 44.0);
    } else {
        local_114 = false;
    }
    bool _e729 = local_114;
    if (_e729) {
        vec2 spot = vec2(x, h_1);
        if (!((distance(spot, vec2(55.0, 106.0)) < 1.7))) {
            local_115 = (distance(spot, vec2(69.0, 112.0)) < 2.2);
        } else {
            local_115 = true;
        }
        bool _e747 = local_115;
        if (!(_e747)) {
            local_116 = (distance(spot, vec2(62.0, 100.0)) < 1.4);
        } else {
            local_116 = true;
        }
        bool _e758 = local_116;
        if (_e758) {
            return (c * vec3(0.81, 0.64, 0.52));
        }
    }
    float corner = ((41.0 + (joy * 8.0)) + (shout * 5.0));
    if ((x < corner)) {
        vec4 arms = _group_0_binding_1_fs.joint[min(((id_7 * 15u) + 14u), 119u)][1];
        float cheer = ((0.53 * max(arms.x, arms.y)) + (0.47 * min(arms.x, arms.y)));
        bool _e810 = curls(id_7);
        float smile = (((((0.411 + (0.34 * sin((float(id_7) * 2.66)))) - (0.56 * focus)) + (cheer * 0.434)) + (joy * 0.634)) + (_e810 ? 0.33 : 0.0));
        bool _e815 = blonde(id_7);
        if (!(_e815)) {
            bool _e819 = curls(id_7);
            local_117 = _e819;
        } else {
            local_117 = true;
        }
        bool _e821 = local_117;
        float lip = mix((((59.0 + (((_e821 ? 0.35 : 0.235) * max(0.0, (x - 13.0))) * smile)) + (q_5.z * 49.0)) + (joy * 4.0)), (69.0 - ((0.007 * x) * x)), dismay);
        float t_2 = (1.0 - ((x * x) / (corner * corner)));
        float open = (mix(((((1.1 + (smile * 5.2)) + (run * 13.0)) + (focus * 12.0)) + mix((cheer * 22.0), (5.0 + (25.0 * shout)), joy)), (3.0 + (cheer * 8.0)), dismay) * t_2);
        if ((abs((h_1 - lip)) < ((2.17 * t_2) + 0.49))) {
            return ink;
        }
        if ((h_1 < lip)) {
            local_118 = (h_1 > (lip - open));
        } else {
            local_118 = false;
        }
        bool _e888 = local_118;
        if (_e888) {
            vec3 hollow = ((h_1 < (lip - (open * 0.59))) ? (warm_1 * 0.886) : (ink * 0.74));
            return ((h_1 > (lip - ((7.0 + (joy * 4.0)) * t_2))) ? vec3(0.989, 0.923, 0.804) : hollow);
        }
        if ((abs(((h_1 - lip) + open)) < (1.14 * t_2))) {
            return (warm_1 * 0.79);
        }
    }
    return c;
}

vec3 airColour(vec3 col_2, vec3 world) {
    vec4 _e5 = _group_0_binding_0_fs.eye;
    float _e11 = _group_0_binding_0_fs.angle.y;
    float _e15 = _group_0_binding_0_fs.angle.x;
    float depth_1 = dot((world.xz - _e5.xy), vec2(_e11, -(_e15)));
    float distance_ = smoothstep(1.3, 16.0, depth_1);
    float _e33 = _group_0_binding_0_fs.frame.w;
    vec3 veil = mix(vec3(0.808, 0.776, 0.622), vec3(0.151, 0.361, 0.619), _e33);
    float _e38 = _group_0_binding_0_fs.frame.w;
    return mix(col_2, veil, (distance_ * (0.134 + (0.051 * _e38))));
}

void main() {
    Lit i = Lit(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2, _vs2fs_location3, _vs2fs_location4, _vs2fs_location5);
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    bool local_3 = false;
    bool local_4 = false;
    bool local_5 = false;
    vec3 tone = vec3(0.0);
    bool local_6 = false;
    bool local_7 = false;
    bool local_8 = false;
    bool local_9 = false;
    bool local_10 = false;
    bool local_11 = false;
    bool local_12 = false;
    bool local_13 = false;
    bool local_14 = false;
    bool local_15 = false;
    bool local_16 = false;
    bool local_17 = false;
    bool local_18 = false;
    bool local_19 = false;
    bool local_20 = false;
    vec3 shadow = vec3(0.0);
    vec3 color = vec3(0.0);
    bool local_21 = false;
    bool local_22 = false;
    bool local_23 = false;
    bool local_24 = false;
    bool local_25 = false;
    bool local_26 = false;
    bool local_27 = false;
    bool local_28 = false;
    bool local_29 = false;
    bool local_30 = false;
    bool local_31 = false;
    bool local_32 = false;
    vec3 n_2 = normalize(i.normal);
    vec3 p_7 = i.world;
    float moon_3 = _group_0_binding_0_fs.frame.w;
    uint id_8 = i.item.x;
    uint k_6 = i.item.y;
    vec3 q_8 = i.local;
    vec4 eye = _group_0_binding_0_fs.eye;
    vec4 lens = _group_0_binding_0_fs.projection;
    float _e25 = _group_0_binding_0_fs.angle.y;
    float _e30 = _group_0_binding_0_fs.angle.x;
    vec2 position = (eye.xy + ((vec2(-(_e25), _e30) * eye.w) * lens.z));
    vec3 view_1 = normalize((vec3(position.x, (lens.z * eye.z), position.y) - p_7));
    if (!((k_6 == 1u))) {
        local = (k_6 == 2u);
    } else {
        local = true;
    }
    bool fabric = local;
    if (!((k_6 == 7u))) {
        local_1 = (k_6 == 18u);
    } else {
        local_1 = true;
    }
    bool hair_1 = local_1;
    if (!((k_6 == 17u))) {
        local_2 = (k_6 == 20u);
    } else {
        local_2 = true;
    }
    bool _e71 = local_2;
    if (!(_e71)) {
        local_3 = (k_6 == 19u);
    } else {
        local_3 = true;
    }
    bool _e78 = local_3;
    if (!(_e78)) {
        local_4 = (k_6 == 14u);
    } else {
        local_4 = true;
    }
    bool face_1 = local_4;
    if (!((k_6 == 0u))) {
        local_5 = face_1;
    } else {
        local_5 = true;
    }
    bool skin_2 = local_5;
    float _e93 = canopy(p_7);
    float tree = (_e93 * (1.0 - moon_3));
    float _e97 = rake(n_2, moon_3);
    float _e98 = sunExposure(p_7, n_2);
    float fill_1 = (smoothstep(0.43, 0.62, dot(n_2, vec3(-0.5535889, 0.7908413, -0.26097766))) * moon_3);
    float visible = max(_e98, fill_1);
    vec3 _e109 = pigment(k_6, id_8);
    tone = _e109;
    float _e114 = _group_0_binding_0_fs.light.w;
    bool title = (_e114 == -2.0);
    if (title) {
        if ((k_6 == 1u)) {
            tone = vec3(1.0, 0.943, 0.83);
        }
        if ((k_6 == 2u)) {
            tone = vec3(0.097, 0.426, 0.471);
        }
        if ((k_6 == 31u)) {
            tone = vec3(0.06, 0.74, 0.72);
        }
        if (!((k_6 == 4u))) {
            local_6 = (k_6 == 15u);
        } else {
            local_6 = true;
        }
        bool _e143 = local_6;
        if (!(_e143)) {
            local_7 = (k_6 == 16u);
        } else {
            local_7 = true;
        }
        bool _e150 = local_7;
        if (_e150) {
            tone = vec3(0.959, 0.269, 0.156);
        }
    }
    if ((k_6 == 48u)) {
        tone = q_8;
    } else {
        if ((k_6 >= 40u)) {
            vec3 enamel[8] = vec3[8](vec3(1.0, 0.358, 0.081), vec3(0.99, 0.925, 0.732), vec3(0.094, 0.089, 0.121), vec3(0.724, 0.833, 0.867), vec3(0.331, 0.146, 0.095), vec3(0.221, 0.236, 0.267), vec3(1.0, 0.704, 0.132), vec3(0.977, 0.086, 0.052));
            tone = enamel[min((k_6 - 40u), 7u)];
        } else {
            if ((k_6 >= 32u)) {
                vec3 _e199 = satchel(k_6, id_8, q_8, i.uv);
                tone = _e199;
            } else {
                float _e203 = _group_0_binding_0_fs.light.w;
                if ((_e203 < -2.5)) {
                    vec3 _e206 = tone;
                    vec3 _e208 = schoolClothes(_e206, k_6, id_8, q_8, i.uv);
                    tone = _e208;
                } else {
                    float _e212 = _group_0_binding_1_fs.lineup.x;
                    if ((_e212 < 0.0)) {
                        if (skin_2) {
                            tone = vec3(0.876, 0.531, 0.327);
                        }
                        if ((k_6 == 1u)) {
                            tone = vec3(1.0, 0.923, 0.781);
                        }
                        if ((k_6 == 2u)) {
                            tone = vec3(0.084, 0.358, 0.392);
                        }
                        if (!((k_6 == 4u))) {
                            local_8 = (k_6 == 15u);
                        } else {
                            local_8 = true;
                        }
                        bool _e239 = local_8;
                        if (!(_e239)) {
                            local_9 = (k_6 == 16u);
                        } else {
                            local_9 = true;
                        }
                        bool _e246 = local_9;
                        if (_e246) {
                            tone = vec3(0.932, 0.236, 0.132);
                        }
                        if ((k_6 == 0u)) {
                            local_10 = (q_8.z > 0.234);
                        } else {
                            local_10 = false;
                        }
                        bool _e259 = local_10;
                        if (_e259) {
                            local_11 = (q_8.y > 1.11);
                        } else {
                            local_11 = false;
                        }
                        bool _e266 = local_11;
                        if (_e266) {
                            local_12 = (q_8.y < 1.253);
                        } else {
                            local_12 = false;
                        }
                        bool _e273 = local_12;
                        if (_e273) {
                            tone = ((abs((q_8.y - 1.181)) < 0.018) ? vec3(1.0, 0.778, 0.147) : vec3(0.046, 0.509, 0.493));
                        }
                    }
                }
            }
        }
    }
    if ((k_6 == 1u)) {
        float _e296 = _group_0_binding_0_fs.light.w;
        local_13 = (_e296 >= -2.5);
    } else {
        local_13 = false;
    }
    bool _e300 = local_13;
    if (_e300) {
        if (!((id_8 == 4u))) {
            local_14 = (id_8 == 6u);
        } else {
            local_14 = true;
        }
        bool rolled = local_14;
        if (!((id_8 == 1u))) {
            local_15 = (id_8 == 3u);
        } else {
            local_15 = true;
        }
        bool piping = local_15;
        if (rolled) {
            local_16 = (i.uv.x > 0.819);
        } else {
            local_16 = false;
        }
        bool _e326 = local_16;
        if (_e326) {
            vec3 _e327 = tone;
            tone = mix(_e327, vec3(1.0, 0.872, 0.608), 0.36);
        }
        if (piping) {
            local_17 = (i.uv.x > 0.919);
        } else {
            local_17 = false;
        }
        bool _e341 = local_17;
        if (_e341) {
            vec3 _e342 = tone;
            tone = mix(_e342, vec3(1.0, 0.968, 0.832), 0.81);
        }
        if (!((id_8 == 7u))) {
            local_18 = (id_8 == 0u);
        } else {
            local_18 = true;
        }
        bool _e357 = local_18;
        if (_e357) {
            local_19 = (i.uv.y < -0.15);
        } else {
            local_19 = false;
        }
        bool _e365 = local_19;
        if (_e365) {
            local_20 = (i.uv.x == 0.0);
        } else {
            local_20 = false;
        }
        bool _e373 = local_20;
        if (_e373) {
            vec3 _e374 = tone;
            tone = (_e374 * 0.57);
        }
    }
    vec3 _e377 = tone;
    vec3 sun = (_e377 * mix(vec3(1.035, 1.0, 0.946), vec3(0.851, 0.955, 1.063), moon_3));
    vec3 _e388 = tone;
    shadow = ((_e388 * vec3(0.694, 0.674, 0.691)) + vec3(0.026, 0.025, 0.046));
    if (skin_2) {
        vec3 _e400 = tone;
        shadow = (_e400 * vec3(0.847, 0.725, 0.651));
    }
    if (hair_1) {
        vec3 _e406 = tone;
        shadow = ((_e406 * vec3(0.591, 0.625, 0.735)) + vec3(0.019, 0.014, 0.021));
    }
    vec3 _e417 = shadow;
    shadow = (_e417 * mix(vec3(1.0), vec3(0.724, 0.802, 1.16), moon_3));
    float terminator = ((_e97 + (0.081 * n_2.y)) + (face_1 ? 0.294 : 0.091));
    float open_1 = (smoothstep(-0.071, 0.013, terminator) * smoothstep(0.23, 0.467, visible));
    vec3 _e441 = shadow;
    color = mix(_e441, sun, open_1);
    if ((k_6 == 2u)) {
        local_21 = (q_8.y < 0.846);
    } else {
        local_21 = false;
    }
    bool _e452 = local_21;
    if (_e452) {
        vec3 _e453 = color;
        color = (_e453 * vec3(0.49, 0.443, 0.393));
    }
    if ((k_6 == 0u)) {
        local_22 = (q_8.y < 1.1);
    } else {
        local_22 = false;
    }
    bool _e467 = local_22;
    if (_e467) {
        local_23 = (abs(q_8.z) < 0.259);
    } else {
        local_23 = false;
    }
    bool _e475 = local_23;
    if (_e475) {
        float lengths[8] = float[8](0.066, 0.011, 0.107, -0.02, 0.131, 0.017, 0.108, 0.056);
        vec3 _e485 = color;
        color = (_e485 * (1.0 - (0.284 * smoothstep((0.74 + lengths[min(id_8, 7u)]), (0.89 + lengths[min(id_8, 7u)]), q_8.y))));
    }
    if (hair_1) {
        float crown_1 = ((q_8.y + (q_8.x * 0.2)) + (q_8.z * 0.11));
        vec3 _e510 = shadow;
        color = mix(_e510, sun, smoothstep(2.417, 2.439, crown_1));
        bool _e515 = blonde(id_8);
        if (!(_e515)) {
            bool _e519 = curls(id_8);
            local_24 = _e519;
        } else {
            local_24 = true;
        }
        bool _e521 = local_24;
        if (!(_e521)) {
            bool _e525 = chestnut(id_8);
            local_25 = _e525;
        } else {
            local_25 = true;
        }
        bool _e527 = local_25;
        if (_e527) {
            vec3 _e528 = tone;
            vec3 low = ((_e528 * vec3(0.766, 0.712, 0.682)) * mix(vec3(1.0), vec3(0.71, 0.77, 1.06), moon_3));
            float band_1 = smoothstep(2.351, 2.374, (crown_1 + (0.012 * sin((q_8.z * 72.0)))));
            float ribbon = smoothstep(0.007, 0.11, ((_e97 + (0.34 * n_2.y)) + (0.13 * sin(((q_8.z * 36.0) + (q_8.y * 11.0))))));
            color = mix(low, sun, (max((0.81 * band_1), (0.87 * ribbon)) * (0.31 + (0.69 * visible))));
            if (!((q_8.x < -0.222))) {
                bool _e587 = curls(id_8);
                local_26 = _e587;
            } else {
                local_26 = true;
            }
            bool _e589 = local_26;
            if (_e589) {
                float sheen = sin((((25.0 * q_8.y) + (4.0 * q_8.x)) + (sin((q_8.z * 27.0)) * 0.44)));
                float brush_1 = (smoothstep(0.6, 0.95, sheen) * smoothstep(-0.22, 0.57, (n_2.y + (0.37 * n_2.x))));
                float under = (1.0 - smoothstep(-0.97, -0.56, sin(((57.0 * q_8.z) + (2.4 * sin(((q_8.y * 9.0) + (q_8.z * 13.0))))))));
                vec3 _e637 = color;
                color = mix(_e637, sun, ((0.34 * (1.0 - smoothstep(1.85, 2.1, q_8.y))) + (0.26 * brush_1)));
                vec3 _e650 = color;
                color = (_e650 * (1.0 - (0.1 * under)));
            }
            float gleam = (1.0 - smoothstep(0.013, 0.026, abs(((crown_1 - 2.43) + (0.016 * sin(((35.0 * q_8.z) + (13.0 * q_8.x))))))));
            bool _e683 = chestnut(id_8);
            vec3 highlight = (_e683 ? vec3(0.681, 0.387, 0.248) : vec3(0.988, 0.839, 0.656));
            vec3 _e685 = color;
            color = mix(_e685, highlight, ((gleam * 0.53) * visible));
        }
    }
    vec3 _e690 = shadow;
    vec3 _e698 = shadow;
    vec3 shade_3 = mix(((_e690 * 0.816) + vec3(0.021, 0.023, 0.043)), ((_e698 * 0.991) + vec3(0.029, 0.031, 0.042)), smoothstep(-0.35, -0.21, _e97));
    vec3 _e710 = color;
    color = mix(_e710, shade_3, tree);
    float _e715 = _group_0_binding_0_fs.light.w;
    if ((_e715 < -2.5)) {
        vec3 _e718 = tone;
        vec3 _e719 = walkLight(_e718, p_7, q_8, n_2, view_1, k_6, moon_3);
        color = _e719;
    }
    if (title) {
        float spark = dot(n_2, vec3(0.813, 0.565, -0.349));
        float cut = smoothstep(0.29, 0.355, spark);
        vec3 blue_1 = vec3(0.424, 0.43, 0.555);
        vec3 shade_4 = mix(blue_1, vec3(0.689, 0.638, 0.68), smoothstep(-0.36, -0.295, spark));
        vec3 fill_2 = (skin_2 ? mix(vec3(0.802, 0.614, 0.651), vec3(0.959, 0.856, 0.818), smoothstep(-0.43, 0.06, spark)) : shade_4);
        vec3 _e753 = tone;
        vec3 _e755 = tone;
        color = mix((_e753 * fill_2), (_e755 * vec3(1.08, 0.886, 0.716)), cut);
        if (hair_1) {
            float crown_2 = ((q_8.y + (0.22 * q_8.x)) + (0.07 * q_8.z));
            float braid = sin(((51.0 * q_8.z) + (3.4 * sin(((q_8.y * 7.2) + (q_8.x * 19.0))))));
            float streak = smoothstep(-0.14, 0.58, ((n_2.y + (0.26 * n_2.x)) + (0.23 * braid)));
            float sheen_1 = (1.0 - smoothstep(0.002, 0.033, abs(((crown_2 - 2.43) + (0.021 * sin(((q_8.z * 31.0) + (q_8.x * 11.0))))))));
            vec3 _e816 = tone;
            vec3 _e822 = tone;
            color = mix((_e816 * vec3(0.744, 0.657, 0.642)), (_e822 * vec3(1.17, 1.108, 1.067)), max((0.71 * streak), cut));
            vec3 _e832 = color;
            color = mix(_e832, vec3(1.0, 0.883, 0.59), max((0.61 * sheen_1), (0.48 * streak)));
        }
        if ((k_6 == 1u)) {
            vec3 _e845 = color;
            color = mix(_e845, vec3(0.874, 0.799, 0.741), 0.19);
        }
        if ((k_6 == 10u)) {
            local_27 = (q_8.y < 0.009);
        } else {
            local_27 = false;
        }
        bool _e860 = local_27;
        if (_e860) {
            float tire = fract(((31.0 * q_8.x) + (14.0 * abs((abs(q_8.z) - 0.147)))));
            vec3 _e873 = color;
            color = (_e873 * (0.48 + (0.11 * smoothstep(0.15, 0.24, tire))));
        }
    }
    if ((k_6 == 0u)) {
        vec3 _e884 = color;
        color = (_e884 * (vec3(1.0) - (vec3(0.22, 0.296, 0.285) * i.fold.x)));
        if ((q_8.y > 1.999)) {
            vec3 _e899 = color;
            color = (_e899 * vec3(0.829, 0.731, 0.716));
        }
    }
    if (!(fabric)) {
        local_28 = (k_6 == 32u);
    } else {
        local_28 = true;
    }
    bool _e911 = local_28;
    if (!(_e911)) {
        local_29 = (k_6 == 33u);
    } else {
        local_29 = true;
    }
    bool _e918 = local_29;
    if (_e918) {
        float ridge = i.fold.x;
        vec3 crease = (q_8 + vec3(0.0, ((0.035 * ridge) + ((0.026 * i.fold.y) * clamp((5.0 * q_8.z), -1.0, 1.0))), (0.028 * i.fold.y)));
        vec3 _e942 = color;
        color = (_e942 * ((1.0 - (0.15 * smoothstep(0.17, 0.27, -(ridge)))) + (0.115 * smoothstep(0.24, 0.32, ridge))));
        vec3 _e958 = color;
        vec3 _e959 = color;
        float _e966 = creases(crease, k_6, i.uv);
        color = mix(_e958, (_e959 * vec3(0.433, 0.411, 0.439)), (_e966 * 0.85));
        if ((k_6 == 1u)) {
            local_30 = (i.uv.x > 1.0);
        } else {
            local_30 = false;
        }
        bool _e979 = local_30;
        if (_e979) {
            vec3 _e980 = color;
            color = (_e980 * (1.0 - (0.42 * smoothstep(1.0, 1.049, i.uv.x))));
        }
        if ((k_6 == 1u)) {
            local_31 = (i.uv.x == 0.0);
        } else {
            local_31 = false;
        }
        bool _e1000 = local_31;
        if (_e1000) {
            local_32 = (q_8.y > 1.34);
        } else {
            local_32 = false;
        }
        bool _e1007 = local_32;
        if (_e1007) {
            vec4 _e1017 = _group_0_binding_1_fs.joint[min(((id_8 * 15u) + 14u), 119u)][1];
            vec2 reach = _e1017.xy;
            float pull = ((q_8.z > 0.0) ? reach.y : reach.x);
            vec2 grain = vec2(abs(q_8.z), q_8.y);
            float _e1037 = stroke(grain, vec2(0.219, 1.846), vec2(0.056, 1.682), 0.006, -0.022);
            float _e1046 = stroke(grain, vec2(0.258, 1.645), vec2(0.129, 1.514), 0.012, -0.012);
            float stretch = (_e1037 + _e1046);
            vec3 _e1048 = color;
            color = (_e1048 * (1.0 - ((0.414 * pull) * stretch)));
        }
    }
    if (face_1) {
        vec3 _e1055 = color;
        vec3 _e1061 = expression(_e1055, q_8, k_6, id_8, (title ? 0.81 : ((1.0 - tree) * open_1)));
        color = _e1061;
    }
    float facing_1 = max(0.0, dot(view_1, n_2));
    float edge_1 = (1.0 - facing_1);
    if (title) {
        float spark_1 = dot(n_2, vec3(0.82, 0.562, -0.23));
        float line = smoothstep(0.62, 0.787, edge_1);
        vec3 yellow = vec3(1.0, 0.748, 0.314);
        vec3 rim_1 = mix(vec3(1.0, 0.389, 0.098), yellow, smoothstep(0.12, 0.69, spark_1));
        float facingLight = smoothstep(-0.36, 0.07, spark_1);
        float roll = (smoothstep(0.59, 0.69, spark_1) * smoothstep(0.22, 0.44, edge_1));
        float glint = (smoothstep(0.66, 0.84, spark_1) * smoothstep(0.59, 0.65, edge_1));
        float amount = max((0.88 * roll), (line * (0.415 + (0.585 * facingLight))));
        vec3 _e1112 = color;
        color = mix(_e1112, mix(rim_1, vec3(1.0, 0.978, 0.838), glint), (amount * (face_1 ? 0.19 : 1.0)));
        vec3 _e1123 = color;
        _fs2p_location0 = vec4(_e1123, 1.0);
        return;
    }
    float rim_2 = (smoothstep(0.713, 0.818, edge_1) * smoothstep(0.343, 0.518, _e97));
    float flash = (smoothstep(0.404, 0.477, edge_1) * smoothstep(0.779, 0.849, _e97));
    float bounce = (smoothstep(0.783, 0.878, edge_1) * smoothstep(0.447, 0.778, _e97));
    float skim = (((max(rim_2, flash) * smoothstep(0.493, 0.775, visible)) * (1.0 - tree)) + ((0.258 * bounce) * tree));
    vec3 honey = mix(vec3(1.0, 0.855, 0.561), vec3(0.491, 0.878, 1.0), moon_3);
    vec3 _e1168 = color;
    color = mix(_e1168, honey, (skim * (face_1 ? 0.496 : 0.827)));
    float ground = (1.0 - smoothstep(0.003, 0.093, p_7.y));
    vec3 _e1180 = color;
    color = (_e1180 * (1.0 - (ground * 0.209)));
    vec3 _e1186 = color;
    vec3 _e1187 = airColour(_e1186, p_7);
    _fs2p_location0 = vec4(_e1187, 1.0);
    return;
}

