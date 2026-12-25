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

layout(std140) uniform Lens_block_0Vertex { Lens _group_0_binding_0_vs; };

layout(std140) uniform Skeletons_block_1Vertex { Skeletons _group_0_binding_1_vs; };

layout(location = 0) in vec3 _p2vs_location0;
layout(location = 1) in vec3 _p2vs_location1;
layout(location = 2) in vec3 _p2vs_location2;
layout(location = 3) in uint _p2vs_location3;
layout(location = 4) in uint _p2vs_location4;
smooth out vec3 _vs2fs_location0;
smooth out vec3 _vs2fs_location1;
smooth out vec3 _vs2fs_location2;
flat out uvec2 _vs2fs_location3;
smooth out vec2 _vs2fs_location4;
smooth out vec2 _vs2fs_location5;

Vertex expandVertex(PackedVertex v_1) {
    return Vertex(vec4(v_1.position, float((v_1.fields & 255u))), vec4(v_1.normal, float(((v_1.fields >> 8u) & 255u))), vec4(float((v_1.fields >> 16u)), v_1.weights), v_1.id);
}

uint roster() {
    float _e3 = _group_0_binding_0_vs.light.z;
    float _e9 = _group_0_binding_1_vs.lineup.x;
    return ((_e9 < 0.0) ? 8u : uint(_e3));
}

vec4 project(vec3 p) {
    bool local_13 = false;
    bool local_14 = false;
    bool local_15 = false;
    vec4 eye = _group_0_binding_0_vs.eye;
    vec4 lens = _group_0_binding_0_vs.projection;
    vec4 a = _group_0_binding_0_vs.angle;
    float dx = dot((p.xz - eye.xy), a.xy);
    float dz = dot((p.xz - eye.xy), vec2(-(a.y), a.x));
    float up = ((eye.w * p.y) - (eye.z * dz));
    float d_2 = ((lens.z - (eye.w * dz)) - (eye.z * p.y));
    float _e47 = _group_0_binding_0_vs.option.x;
    float _e52 = _group_0_binding_0_vs.light.w;
    float _e71 = _group_0_binding_0_vs.light.w;
    if (!((_e71 == -1.25))) {
        float _e80 = _group_0_binding_0_vs.light.w;
        local_13 = (_e80 < -2.5);
    } else {
        local_13 = true;
    }
    bool _e84 = local_13;
    if (!(_e84)) {
        float _e91 = _group_0_binding_0_vs.impact.x;
        if ((_e91 != 0.0)) {
            float _e99 = _group_0_binding_0_vs.option.y;
            local_15 = (_e99 > 0.5);
        } else {
            local_15 = false;
        }
        bool _e103 = local_15;
        local_14 = _e103;
    } else {
        local_14 = true;
    }
    bool _e105 = local_14;
    return vec4(((((dx * a.z) - (up * a.w)) * lens.x) + ((_e52 == -2.0) ? (_e47 * d_2) : 0.0)), ((((up * a.z) + (dx * a.w)) * lens.y) + (d_2 * lens.w)), (d_2 - (_e105 ? 0.34 : 2.0)), d_2);
}

Lit streetBike(Vertex v_2) {
    vec3 d = vec3(0.0);
    vec3 n = vec3(0.0);
    vec3 q = v_2.position.xyz;
    vec4 t = _group_0_binding_1_vs.rolling;
    d = q;
    n = v_2.normal.xyz;
    if ((v_2.position.w > 0.0)) {
        vec2 hub = vec2(((v_2.position.w > 1.0) ? 0.47 : -0.47), 0.297);
        mat2x2 r = mat2x2(t.zw, vec2(-(t.w), t.z));
        d = vec3((hub + (r * (q.xy - hub))), q.z);
        vec3 _e35 = n;
        float _e39 = n.z;
        n = vec3((r * _e35.xy), _e39);
    }
    mat2x2 lean = mat2x2(t.xy, vec2(-(t.y), t.x));
    vec4 _e49 = _group_0_binding_1_vs.bike;
    float _e52 = d.x;
    vec3 _e53 = d;
    vec3 p_2 = (_e49.xyz + vec3(_e52, (lean * _e53.yz)));
    vec4 _e58 = project(p_2);
    float _e60 = n.x;
    vec3 _e61 = n;
    return Lit(_e58, vec3(_e60, (lean * _e61.yz)), p_2, q, uvec2(0u, uint(v_2.normal.w)), vec2(0.0), vec2(0.0));
}

Lit droppedBag(Vertex v_3, uint id) {
    vec3 d_1 = vec3(0.0);
    vec4 spots[8] = vec4[8](vec4(0.27, 0.35, -0.1, 1.32), vec4(-0.27, 0.35, -3.04, 1.32), vec4(-0.93, 0.55, 3.09, 1.32), vec4(0.93, 0.55, 0.05, 1.32), vec4(0.39, -0.44, -0.44, 0.24), vec4(-0.43, -0.39, -2.83, 0.31), vec4(-1.11, -0.48, -1.83, 0.16), vec4(1.07, -0.43, 0.11, 1.23));
    vec4 site = spots[min(id, 7u)];
    vec4 _e50 = _group_0_binding_1_vs.lineup;
    vec2 centre = ((sign(site.xy) * _e50.yz) + site.xy);
    float cs = cos(site.z);
    float sn = sin(site.z);
    float c = cos(site.w);
    float s = sin(site.w);
    vec3 across = vec3(-(sn), 0.0, cs);
    vec3 back = vec3(cs, 0.0, sn);
    mat3x3 basis = mat3x3(((back * c) - vec3(0.0, s, 0.0)), ((back * s) + vec3(0.0, c, 0.0)), across);
    vec3 q_1 = v_3.position.xyz;
    d_1 = (q_1 - vec3(-0.33, 1.284, 0.0));
    float _e88 = d_1.x;
    float loose = max(0.0, (_e88 - 0.14));
    float _e94 = d_1.x;
    d_1.x = (_e94 - (0.855 * loose));
    float _e99 = d_1.y;
    d_1.y = (_e99 - (0.75 * loose));
    float _e104 = d_1.z;
    float _e106 = d_1.z;
    d_1.z = (_e104 + ((sign(_e106) * 0.11) * loose));
    float _e113 = d_1.y;
    d_1.y = (_e113 * 0.933);
    float h = ((0.14 * s) + 0.006);
    float _e127 = _group_0_binding_1_vs.lineup.w;
    vec3 _e128 = d_1;
    vec3 p_3 = (vec3(centre.x, 0.0, centre.y) + (_e127 * ((basis * _e128) + vec3(0.0, h, 0.0))));
    vec4 _e136 = project(p_3);
    return Lit(_e136, (basis * v_3.normal.xyz), p_3, q_1, uvec2(id, uint(v_3.normal.w)), v_3.weights.zw, vec2(0.0));
}

bool selectedKit(uint mask) {
    float _e4 = _group_0_binding_1_vs.lineup.x;
    return ((uint(max(0.0, _e4)) & mask) != 0u);
}

bool blonde(uint id_1) {
    bool local_16 = false;
    if ((id_1 == 1u)) {
        bool _e6 = selectedKit(1u);
        local_16 = _e6;
    } else {
        local_16 = false;
    }
    bool _e8 = local_16;
    return _e8;
}

bool curls(uint id_2) {
    bool local_17 = false;
    if ((id_2 == 7u)) {
        bool _e6 = selectedKit(4u);
        local_17 = _e6;
    } else {
        local_17 = false;
    }
    bool _e8 = local_17;
    return _e8;
}

bool chestnut(uint id_3) {
    bool local_18 = false;
    if ((id_3 == 6u)) {
        bool _e6 = selectedKit(2u);
        local_18 = _e6;
    } else {
        local_18 = false;
    }
    bool _e8 = local_18;
    return _e8;
}

vec3 handFrame(vec3 v_4, vec2 twist, vec2 bend) {
    float y = ((v_4.y * bend.x) - (v_4.z * bend.y));
    float z = ((v_4.y * bend.y) + (v_4.z * bend.x));
    return vec3(((v_4.x * twist.x) + (z * twist.y)), y, ((z * twist.x) - (v_4.x * twist.y)));
}

vec2 localAir(mat4x4 frame) {
    vec3 gust = vec3(0.96, 0.0, 0.32);
    return vec2(dot(gust, normalize(frame[0].xyz)), dot(gust, normalize(frame[2].xyz)));
}

Lit pose(Vertex v_5) {
    uint mat = 0u;
    bool local_19 = false;
    bool local_20 = false;
    bool local_21 = false;
    bool local_22 = false;
    bool local_23 = false;
    bool local_24 = false;
    bool local_25 = false;
    bool keep = false;
    bool local_26 = false;
    bool local_27 = false;
    bool local_28 = false;
    bool local_29 = false;
    bool local_30 = false;
    bool local_31 = false;
    bool local_32 = false;
    bool local_33 = false;
    vec3 loc = vec3(0.0);
    bool local_34 = false;
    bool local_35 = false;
    bool local_36 = false;
    bool local_37 = false;
    vec3 sculpt = vec3(0.0);
    vec3 normal = vec3(0.0);
    vec2 pleat = vec2(0.0);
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
    bool local_51 = false;
    bool local_52 = false;
    bool local_53 = false;
    bool local_54 = false;
    bool local_55 = false;
    bool local_56 = false;
    bool local_57 = false;
    bool local_58 = false;
    bool local_59 = false;
    bool local_60 = false;
    bool local_61 = false;
    bool local_62 = false;
    bool local_63 = false;
    bool local_64 = false;
    float bend_1 = 0.0;
    float sway = 0.0;
    bool local_65 = false;
    bool local_66 = false;
    float trim = 0.0;
    bool local_67 = false;
    vec3 p_1 = vec3(0.0);
    vec3 n_1 = vec3(0.0);
    bool local_68 = false;
    bool local_69 = false;
    bool local_70 = false;
    bool local_71 = false;
    bool local_72 = false;
    bool local_73 = false;
    bool local_74 = false;
    bool local_75 = false;
    bool local_76 = false;
    bool local_77 = false;
    bool local_78 = false;
    bool local_79 = false;
    bool local_80 = false;
    bool local_81 = false;
    bool local_82 = false;
    bool local_83 = false;
    bool local_84 = false;
    uint _e9 = roster();
    float _e20 = _group_0_binding_0_vs.light.w;
    uint id_4 = ((_e20 == -2.0) ? 1u : (v_5.id % (_e9 + (uint((_e9 == 0u)) * (1u - _e9)))));
    mat = uint(v_5.normal.w);
    float _e31 = _group_0_binding_0_vs.light.w;
    bool walk = (_e31 < -2.5);
    uint _e34 = mat;
    if ((_e34 == 48u)) {
        mat4x4 lens_1 = _group_0_binding_1_vs.joint[min((id_4 * 15u), 119u)];
        vec3 pos = (lens_1 * vec4(v_5.position.z, v_5.position.y, -(v_5.position.x), 1.0)).xyz;
        vec3 dir = (lens_1 * vec4(v_5.normal.z, v_5.normal.y, -(v_5.normal.x), 0.0)).xyz;
        vec4 _e66 = project(pos);
        uint _e69 = mat;
        return Lit(_e66, dir, pos, v_5.weights.yzw, uvec2(id_4, _e69), vec2(0.0), vec2(0.0));
    }
    uint _e76 = mat;
    if ((_e76 >= 40u)) {
        uint _e81 = mat;
        local_19 = (_e81 < 48u);
    } else {
        local_19 = false;
    }
    bool _e85 = local_19;
    if (_e85) {
        Lit _e86 = streetBike(v_5);
        return _e86;
    }
    uint _e87 = mat;
    if ((_e87 >= 32u)) {
        uint _e92 = mat;
        local_20 = (_e92 < 40u);
    } else {
        local_20 = false;
    }
    bool _e96 = local_20;
    if (_e96) {
        local_21 = !(walk);
    } else {
        local_21 = false;
    }
    bool _e101 = local_21;
    if (_e101) {
        Lit _e102 = droppedBag(v_5, id_4);
        return _e102;
    }
    uint _e103 = mat;
    if (!((_e103 == 18u))) {
        uint _e109 = mat;
        if ((_e109 >= 21u)) {
            uint _e114 = mat;
            local_23 = (_e114 < 32u);
        } else {
            local_23 = false;
        }
        bool _e118 = local_23;
        local_22 = _e118;
    } else {
        local_22 = true;
    }
    bool _e120 = local_22;
    if (!(_e120)) {
        uint _e124 = mat;
        local_24 = (_e124 == 7u);
    } else {
        local_24 = true;
    }
    bool _e128 = local_24;
    if (!(_e128)) {
        uint _e132 = mat;
        local_25 = (_e132 >= 49u);
    } else {
        local_25 = true;
    }
    bool _e136 = local_25;
    if (_e136) {
        uint _e137 = mat;
        uint _e142 = mat;
        uint _e147 = mat;
        uint owner = ((_e147 >= 27u) ? (max(_e142, 21u) - 21u) : (max(_e137, 20u) - 20u));
        uint _e154 = mat;
        keep = ((_e154 == 26u) ? (id_4 == 4u) : (owner == id_4));
        bool _e159 = blonde(id_4);
        if (_e159) {
            uint _e160 = mat;
            if ((_e160 >= 29u)) {
                uint _e165 = mat;
                local_26 = (_e165 <= 31u);
            } else {
                local_26 = false;
            }
            bool _e169 = local_26;
            keep = _e169;
        }
        bool _e170 = curls(id_4);
        if (_e170) {
            uint _e171 = mat;
            keep = (_e171 == 49u);
        }
        bool _e174 = chestnut(id_4);
        if (_e174) {
            uint _e175 = mat;
            if (!((_e175 == 50u))) {
                uint _e181 = mat;
                local_27 = (_e181 == 51u);
            } else {
                local_27 = true;
            }
            bool _e185 = local_27;
            keep = _e185;
        }
        bool _e186 = keep;
        uint _e189 = mat;
        if (!(((_e189 == 7u) ? (id_4 != 2u) : _e186))) {
            return Lit(vec4(0.0, 0.0, 2.0, 1.0), vec3(0.0, 1.0, 0.0), vec3(0.0), vec3(0.0), uvec2(id_4, 8u), vec2(0.0), vec2(0.0));
        }
        uint _e216 = mat;
        if (!((_e216 == 7u))) {
            uint _e222 = mat;
            local_28 = (_e222 == 22u);
        } else {
            local_28 = true;
        }
        bool _e226 = local_28;
        if (!(_e226)) {
            uint _e230 = mat;
            local_29 = (_e230 == 21u);
        } else {
            local_29 = true;
        }
        bool _e234 = local_29;
        mat = (_e234 ? 7u : 18u);
        if ((v_5.normal.w == 26.0)) {
            mat = 5u;
        }
        if ((v_5.normal.w == 31.0)) {
            mat = 31u;
        }
    }
    uint base = (id_4 * 15u);
    mat4x4 a_1 = _group_0_binding_1_vs.joint[min((base + uint(v_5.position.w)), 119u)];
    mat4x4 b = _group_0_binding_1_vs.joint[min((base + uint(v_5.weights.x)), 119u)];
    uint _e266 = mat;
    if ((_e266 == 1u)) {
        local_30 = (v_5.weights.z == 0.0);
    } else {
        local_30 = false;
    }
    bool _e276 = local_30;
    if (_e276) {
        local_31 = (v_5.position.w == 1.0);
    } else {
        local_31 = false;
    }
    bool _e284 = local_31;
    if (_e284) {
        local_32 = (v_5.weights.x == 2.0);
    } else {
        local_32 = false;
    }
    bool torso = local_32;
    if (walk) {
        local_33 = torso;
    } else {
        local_33 = false;
    }
    bool _e309 = local_33;
    float freeHem = (_e309 ? ((1.0 - smoothstep(1.27, 1.53, v_5.position.y)) * smoothstep(-0.21, 0.035, v_5.position.x)) : 0.0);
    float blend = (torso ? (mix(0.96, 1.0, v_5.weights.y) - (0.58 * freeHem)) : v_5.weights.y);
    mat4x4 m = ((a_1 * (1.0 - blend)) + (b * blend));
    loc = v_5.position.xyz;
    bool _e331 = blonde(id_4);
    if (_e331) {
        uint _e334 = mat;
        local_34 = (_e334 == 7u);
    } else {
        local_34 = false;
    }
    bool _e338 = local_34;
    if (_e338) {
        float _e340 = loc.x;
        float _e345 = loc.y;
        float brow = (smoothstep(0.05, 0.121, _e340) * (1.0 - smoothstep(2.415, 2.47, _e345)));
        float _e353 = loc.x;
        loc.x = (_e353 + (0.005 * brow));
        float _e358 = loc.y;
        loc.y = (_e358 - (0.005 * brow));
    }
    vec4 play = _group_0_binding_1_vs.joint[min((base + 14u), 119u)][0];
    if (!((id_4 == 2u))) {
        local_35 = (id_4 == 5u);
    } else {
        local_35 = true;
    }
    bool _e378 = local_35;
    if (_e378) {
        local_36 = (v_5.position.w >= 10.0);
    } else {
        local_36 = false;
    }
    bool _e386 = local_36;
    if (_e386) {
        float _e390 = loc.y;
        local_37 = (_e390 < 1.09);
    } else {
        local_37 = false;
    }
    bool _e394 = local_37;
    if (_e394) {
        float _e396 = loc.x;
        loc.x = (_e396 * 1.23);
        float _e400 = loc.z;
        float _e402 = loc.z;
        float _e404 = loc.z;
        loc.z = (_e400 + (0.26 * (_e402 - (sign(_e404) * 0.317))));
    }
    vec3 _e412 = loc;
    sculpt = _e412;
    normal = v_5.normal.xyz;
    vec4 motion = _group_0_binding_1_vs.joint[min((base + 14u), 119u)][3];
    float _e433 = _group_0_binding_1_vs.joint[min((base + 14u), 119u)][2][3];
    float _e437 = _group_0_binding_0_vs.frame.x;
    float flutter = (walk ? ((_e437 * 7.1) + (float(id_4) * 2.1)) : _e433);
    float trail = (walk ? (0.55 * motion.y) : motion.x);
    float lift = (walk ? (0.42 * motion.z) : motion.y);
    float activity = (walk ? 0.43 : motion.z);
    float wind = _group_0_binding_1_vs.idleWind[min((id_4 / 4u), 1u)][min((id_4 % 4u), 3u)];
    float cotton = min(1.0, (activity + (0.57 * wind)));
    vec4 articulation = _group_0_binding_1_vs.joint[min((base + 14u), 119u)][1];
    float _e488 = loc.z;
    float clavicle = ((_e488 > 0.0) ? articulation.y : articulation.x);
    float slackY = mix(0.064, 0.009, clavicle);
    float slackZ = (0.002 + (0.018 * clavicle));
    float _e512 = loc.z;
    float _e519 = _group_0_binding_1_vs.sleeves[min((id_4 / 2u), 3u)][min(((2u * (id_4 % 2u)) + ((_e512 > 0.0) ? 1u : 0u)), 3u)];
    float loadSleeve = (walk ? 0.0 : _e519);
    float slide = (loadSleeve * mix(0.075, 1.0, smoothstep(0.015, 0.42, clavicle)));
    float lengths[8] = float[8](0.312, 0.26, 0.319, 0.27, 0.238, 0.325, 0.256, 0.291);
    float travel = ((0.605 * slide) * lengths[min(id_4, 7u)]);
    vec4 drift = _group_0_binding_1_vs.fabric[min((id_4 * 2u), 15u)];
    vec4 lag = _group_0_binding_1_vs.fabric[min(((id_4 * 2u) + 1u), 15u)];
    uint _e559 = mat;
    if ((_e559 == 0u)) {
        if (!((v_5.position.w == 10.0))) {
            local_39 = (v_5.position.w == 12.0);
        } else {
            local_39 = true;
        }
        bool _e576 = local_39;
        local_38 = _e576;
    } else {
        local_38 = false;
    }
    bool _e578 = local_38;
    if (_e578) {
        float _e580 = sculpt.y;
        float _e584 = loc.y;
        sculpt.y = (_e580 + ((0.158 * slide) * smoothstep(1.65, 1.761, _e584)));
        float hem = (((1.948 - lengths[min(id_4, 7u)]) + travel) - (0.02 * slide));
        float _e604 = sculpt.y;
        pleat.x = smoothstep((hem - 0.114), (hem + 0.012), _e604);
    }
    uint _e606 = mat;
    if ((_e606 == 0u)) {
        if (!((v_5.position.w == 4.0))) {
            local_41 = (v_5.position.w == 7.0);
        } else {
            local_41 = true;
        }
        bool _e623 = local_41;
        local_40 = _e623;
    } else {
        local_40 = false;
    }
    bool _e625 = local_40;
    if (_e625) {
        float build[8] = float[8](0.066, 0.04, 0.12, 0.081, 0.013, 0.126, 0.094, 0.051);
        float _e636 = loc.y;
        float calf = (1.0 - smoothstep(0.028, 0.199, abs((_e636 - 0.495))));
        float _e653 = loc.y;
        float _e659 = loc.y;
        float size_1 = ((((0.098 + build[min(id_4, 7u)]) + (0.04 * calf)) * smoothstep(0.26, 0.44, _e653)) * (1.0 - smoothstep(0.837, 0.932, _e659)));
        float _e667 = sculpt.x;
        float _e669 = loc.x;
        sculpt.x = (_e667 + ((size_1 * _e669) - (0.004 * calf)));
        float _e676 = sculpt.z;
        float _e678 = loc.z;
        float _e680 = loc.z;
        sculpt.z = (_e676 + (size_1 * (_e678 - (0.147 * sign(_e680)))));
        float _e688 = loc.y;
        float rear = (1.0 - smoothstep(0.19, 0.38, abs((_e688 - 0.72))));
        float fold = (-(dot(a_1[0].xyz, b[0].xyz)) / max(1e-5, dot(a_1[0].xyz, a_1[0].xyz)));
        float _e712 = sculpt.x;
        float _e714 = sculpt.x;
        sculpt.x = (_e712 - (min(0.0, _e714) * ((0.62 * rear) * smoothstep(0.51, 0.99, fold))));
    }
    uint _e725 = mat;
    if ((_e725 == 0u)) {
        float _e733 = _group_0_binding_0_vs.light.w;
        local_42 = (_e733 >= -2.5);
    } else {
        local_42 = false;
    }
    bool _e737 = local_42;
    if (_e737) {
        local_43 = (v_5.position.w >= 10.0);
    } else {
        local_43 = false;
    }
    bool _e745 = local_43;
    if (_e745) {
        float _e747 = loc.y;
        float hand = (1.0 - smoothstep(1.065, 1.237, _e747));
        float _e754 = sculpt.x;
        sculpt.x = (_e754 * (1.0 + (0.125 * hand)));
        float _e761 = sculpt.z;
        float _e765 = loc.z;
        float _e767 = loc.z;
        sculpt.z = (_e761 + ((0.109 * hand) * (_e765 - (0.317 * sign(_e767)))));
        float _e775 = sculpt.y;
        float _e779 = loc.y;
        sculpt.y = (_e775 + ((0.09 * hand) * (_e779 - 1.08)));
    }
    float _e787 = _group_0_binding_0_vs.light.w;
    if ((_e787 == -2.0)) {
        uint _e790 = mat;
        if ((_e790 == 0u)) {
            local_44 = (v_5.position.w == 13.0);
        } else {
            local_44 = false;
        }
        bool _e800 = local_44;
        if (_e800) {
            local_45 = (v_5.weights.w < -1.0);
        } else {
            local_45 = false;
        }
        bool _e808 = local_45;
        if (_e808) {
            float _e810 = loc.y;
            float tip = (1.0 - smoothstep(0.879, 1.014, _e810));
            float _e817 = loc.x;
            float _e822 = loc.y;
            float thumb = (smoothstep(0.059, 0.073, _e817) * smoothstep(0.94, 0.995, _e822));
            float _e828 = sculpt.x;
            float _e830 = loc.x;
            sculpt.x = (_e828 + ((tip * ((0.61 * _e830) - 0.006)) + (0.026 * thumb)));
            float _e841 = sculpt.z;
            sculpt.z = (_e841 + (0.023 * thumb));
            float _e846 = sculpt.y;
            float _e848 = loc.x;
            sculpt.y = (_e846 + ((tip * (0.013 - (0.13 * _e848))) + (0.014 * thumb)));
        }
        uint _e858 = mat;
        if ((_e858 == 0u)) {
            local_46 = (v_5.position.w >= 12.0);
        } else {
            local_46 = false;
        }
        bool _e868 = local_46;
        if (_e868) {
            vec3 pivot = vec3(0.0, 1.095, 0.317);
            vec3 _e873 = sculpt;
            float _e876 = loc.y;
            sculpt = (pivot + ((_e873 - pivot) * mix(0.88, 1.0, smoothstep(1.07, 1.18, _e876))));
        }
        if (!((v_5.position.w == 9.0))) {
            local_47 = (v_5.position.w == 6.0);
        } else {
            local_47 = true;
        }
        bool _e897 = local_47;
        if (_e897) {
            float _e899 = loc.z;
            vec3 ankle = vec3(0.0, 0.13, (0.147 * sign(_e899)));
            vec3 _e906 = sculpt;
            sculpt = (ankle + ((_e906 - ankle) * ((v_5.position.w == 9.0) ? 1.165 : 1.06)));
        }
    }
    float _e920 = _group_0_binding_0_vs.light.w;
    if ((_e920 < -2.5)) {
        local_48 = (id_4 == 0u);
    } else {
        local_48 = false;
    }
    bool _e928 = local_48;
    if (_e928) {
        uint _e931 = mat;
        local_49 = (_e931 == 0u);
    } else {
        local_49 = false;
    }
    bool _e935 = local_49;
    if (_e935) {
        if (!((v_5.position.w == 10.0))) {
            local_51 = (v_5.position.w == 11.0);
        } else {
            local_51 = true;
        }
        bool _e950 = local_51;
        local_50 = _e950;
    } else {
        local_50 = false;
    }
    bool _e952 = local_50;
    if (_e952) {
        float _e956 = loc.y;
        local_52 = (_e956 < 1.408);
    } else {
        local_52 = false;
    }
    bool carrying = local_52;
    if (carrying) {
        vec4 wrist = _group_0_binding_1_vs.joint[min((base + 14u), 119u)][2];
        vec2 neutral = vec2(1.0, 0.0);
        float _e974 = loc.y;
        vec2 twist_1 = normalize(mix(neutral, wrist.xy, (1.0 - smoothstep(1.104, 1.408, _e974))));
        float _e984 = loc.y;
        vec2 bend_2 = normalize(mix(neutral, wrist.zw, (1.0 - smoothstep(1.046, 1.137, _e984))));
        vec3 pivot_1 = vec3(0.0, 1.092, -0.317);
        if ((v_5.weights.w < -1.0)) {
            float _e1001 = loc.y;
            float tip_1 = (1.0 - smoothstep(0.887, 0.984, _e1001));
            float _e1008 = sculpt.x;
            sculpt.x = (_e1008 * (1.0 + (tip_1 * (0.19 + (0.24 * motion.x)))));
            float _e1019 = sculpt.z;
            sculpt.z = (_e1019 + (tip_1 * (0.028 - (motion.x * 0.047))));
            float _e1028 = sculpt.y;
            sculpt.y = (_e1028 - ((tip_1 * motion.x) * 0.007));
        }
        vec3 _e1034 = sculpt;
        vec3 _e1036 = handFrame((_e1034 - pivot_1), twist_1, bend_2);
        sculpt = (pivot_1 + _e1036);
        vec3 _e1038 = normal;
        vec3 _e1039 = handFrame(_e1038, twist_1, bend_2);
        normal = _e1039;
    }
    uint _e1040 = mat;
    if ((_e1040 >= 32u)) {
        float sway_1 = ((0.63 * motion.y) + (1.9 * drift.z));
        uint _e1050 = mat;
        if ((_e1050 == 36u)) {
            float _e1056 = loc.y;
            local_53 = (_e1056 < 1.8);
        } else {
            local_53 = false;
        }
        bool web = local_53;
        float _e1062 = loc.x;
        float seat = (1.0 - smoothstep(-0.27, -0.064, _e1062));
        float _e1069 = loc.y;
        float slack = ((1.0 - smoothstep(1.31, 2.02, _e1069)) * seat);
        float width = ((id_4 == 4u) ? -0.035 : ((id_4 == 3u) ? 0.05 : 0.0));
        float _e1086 = sculpt.x;
        sculpt.x = (_e1086 - ((seat * 0.023) + (slack * (0.013 + (0.009 * motion.z)))));
        float _e1098 = sculpt.y;
        sculpt.y = (_e1098 + (slack * (((0.014 * motion.z) + (0.36 * drift.y)) - width)));
        float _e1110 = sculpt.z;
        float _e1114 = loc.z;
        sculpt.z = (_e1110 + (slack * ((0.04 * sway_1) + (_e1114 * width))));
        if (web) {
            float tension = smoothstep(0.0, 1.0, v_5.weights.w);
            float _e1125 = sculpt.y;
            sculpt.y = (_e1125 + (((0.009 * tension) * (1.0 - tension)) * motion.z));
        }
        uint _e1134 = mat;
        if ((_e1134 == 38u)) {
            float loose_1 = v_5.weights.w;
            float _e1140 = sculpt.z;
            sculpt.z = (_e1140 + ((loose_1 * 0.039) * sway_1));
            float _e1146 = sculpt.x;
            sculpt.x = (_e1146 - ((loose_1 * 0.012) * (1.0 + motion.z)));
        }
    }
    if ((v_5.position.w == 3.0)) {
        bool loose_2 = (v_5.normal.w == 51.0);
        float _e1163 = loc.y;
        if (!((v_5.normal.w == 30.0))) {
            local_54 = loose_2;
        } else {
            local_54 = true;
        }
        bool _e1177 = local_54;
        float jaw = (_e1177 ? 0.0 : (1.0 - smoothstep(2.184, 2.283, _e1163)));
        if (!((id_4 == 2u))) {
            local_55 = (id_4 == 5u);
        } else {
            local_55 = true;
        }
        bool heavy = local_55;
        if (!((id_4 == 3u))) {
            local_56 = (id_4 == 4u);
        } else {
            local_56 = true;
        }
        bool _e1197 = local_56;
        float broad = (heavy ? 0.068 : (_e1197 ? -0.047 : 0.048));
        float _e1204 = sculpt.z;
        sculpt.z = (_e1204 * (1.0 + (((id_4 == 0u) ? 0.0 : broad) * (0.38 + jaw))));
        float _e1216 = sculpt.y;
        sculpt.y = (_e1216 - (jaw * (heavy ? 0.013 : ((id_4 == 3u) ? 0.008 : 0.0))));
        float _e1227 = sculpt.x;
        if (!((id_4 == 1u))) {
            local_57 = (id_4 == 4u);
        } else {
            local_57 = true;
        }
        bool _e1236 = local_57;
        sculpt.x = (_e1227 + (jaw * (heavy ? 0.009 : (_e1236 ? -0.009 : 0.0))));
        bool _e1244 = blonde(id_4);
        if (!(_e1244)) {
            bool _e1248 = curls(id_4);
            local_58 = _e1248;
        } else {
            local_58 = true;
        }
        bool _e1250 = local_58;
        if (!(_e1250)) {
            bool _e1254 = chestnut(id_4);
            local_59 = _e1254;
        } else {
            local_59 = true;
        }
        bool _e1256 = local_59;
        if (_e1256) {
            local_60 = (v_5.normal.w != 30.0);
        } else {
            local_60 = false;
        }
        bool _e1264 = local_60;
        if (_e1264) {
            local_61 = !(loose_2);
        } else {
            local_61 = false;
        }
        bool _e1269 = local_61;
        if (_e1269) {
            float _e1271 = loc.y;
            float cheek = (1.0 - smoothstep(2.205, 2.304, _e1271));
            float _e1278 = loc.y;
            float chin = (1.0 - smoothstep(2.158, 2.247, _e1278));
            float _e1285 = sculpt.z;
            sculpt.z = (_e1285 * ((1.044 + (0.075 * cheek)) + (0.068 * chin)));
            float _e1295 = sculpt.y;
            float _e1299 = loc.z;
            float _e1307 = loc.y;
            sculpt.y = (_e1295 + ((0.013 * chin) - ((0.012 * smoothstep(0.004, 0.066, abs(_e1299))) * (1.0 - smoothstep(2.18, 2.247, _e1307)))));
            float _e1317 = sculpt.x;
            sculpt.x = (_e1317 - (0.007 * chin));
            bool _e1321 = curls(id_4);
            if (_e1321) {
                float _e1323 = sculpt.z;
                sculpt.z = (_e1323 * (1.019 + (0.036 * cheek)));
                float _e1330 = sculpt.y;
                float _e1334 = loc.y;
                sculpt.y = (_e1330 + ((0.003 * chin) - (0.003 * smoothstep(2.28, 2.48, _e1334))));
                float _e1343 = sculpt.x;
                sculpt.x = (_e1343 - (0.005 * cheek));
            }
        }
        uint _e1347 = mat;
        if (!((_e1347 == 18u))) {
            uint _e1353 = mat;
            local_62 = (_e1353 == 7u);
        } else {
            local_62 = true;
        }
        bool _e1357 = local_62;
        if (_e1357) {
            local_63 = (v_5.weights.w < 0.0);
        } else {
            local_63 = false;
        }
        bool _e1365 = local_63;
        if (_e1365) {
            float t_1 = v_5.weights.z;
            bool high = (v_5.weights.w < -1.0);
            bool _e1372 = curls(id_4);
            float gain = (high ? 0.48 : (_e1372 ? 0.19 : 0.11));
            vec4 response = _group_0_binding_1_vs.hair[min(id_4, 7u)];
            vec2 drag = mix(response.xy, response.zw, ((high ? 0.68 : 0.17) * t_1));
            float _e1396 = loc.z;
            float wave = (0.018 * sin((((0.76 * flutter) - (2.7 * t_1)) + (3.0 * _e1396))));
            float free = ((t_1 * t_1) * min(-(v_5.weights.w), 1.0));
            float rise = ((gain * drag.x) + ((high ? 1.0 : 0.26) * wave));
            float _e1418 = loc.x;
            float flow = (1.0 - smoothstep(-0.147, 0.085, _e1418));
            vec2 _e1424 = localAir(a_1);
            vec2 breeze = ((_e1424 * wind) * (high ? 0.043 : 0.018));
            vec3 _e1430 = sculpt;
            sculpt = (_e1430 + (free * vec3((breeze.x - (flow * ((0.023 * play.x) + (0.38 * rise)))), (rise + (flow * ((0.033 * play.x) + (0.011 * wind)))), (((gain * drag.y) + (0.17 * wave)) + breeze.y))));
        }
        if (!((v_5.normal.w == 30.0))) {
            local_64 = loose_2;
        } else {
            local_64 = true;
        }
        bool _e1466 = local_64;
        if (_e1466) {
            vec3 tie = (loose_2 ? vec3(-0.18, 2.305, 0.0) : vec3(-0.198, 2.465, 0.0));
            vec3 _e1476 = sculpt;
            vec3 delta = (_e1476 - tie);
            float t_2 = v_5.weights.w;
            float release = (loose_2 ? smoothstep(0.21, 0.76, t_2) : smoothstep(0.07, 0.53, t_2));
            vec4 drag_1 = _group_0_binding_1_vs.hair[min(id_4, 7u)];
            vec2 lag_1 = mix(drag_1.xy, drag_1.zw, smoothstep(0.29, 0.91, t_2));
            float ripple = sin(((0.77 * flutter) - (3.4 * t_2)));
            vec2 _e1504 = localAir(a_1);
            vec2 breeze_1 = (_e1504 * wind);
            float swing = (((0.028 * wind) - (0.081 * min(0.14, breeze_1.x))) + ((0.018 + (0.056 * activity)) * ripple));
            float lengthScale = max(0.0001, length(a_1[1].xyz));
            float rise_1 = (a_1[0].y / lengthScale);
            float height = ((a_1 * vec4(-0.24, 2.53, 0.0, 1.0)).y / lengthScale);
            float low = (1.0 - smoothstep(0.24, 1.64, height));
            float bendFree = (((((0.88 * play.z) + lag_1.x) + (0.045 * lift)) + swing) + (0.69 * rise_1));
            bend_1 = (release * clamp(mix(bendFree, (1.135 + rise_1), low), -0.22, 2.1));
            sway = (release * (((((0.028 * sin(((0.46 * flutter) - (3.0 * t_2)))) + (0.052 * trail)) - (0.053 * play.w)) + lag_1.y) + ((0.026 + (0.048 * t_2)) * breeze_1.y)));
            if (loose_2) {
                float _e1602 = loc.z;
                bend_1 = (release * clamp(mix((((((0.93 * play.z) + (0.79 * lag_1.x)) + (0.78 * rise_1)) + swing) + (0.047 * sin(((flutter - (4.0 * t_2)) + (9.0 * _e1602))))), (1.41 + rise_1), low), -0.09, 1.97));
                float _e1617 = sway;
                float _e1619 = loc.z;
                float _e1626 = loc.z;
                sway = (_e1617 + (release * (((0.33 * _e1619) * activity) + (0.017 * sin((((0.75 * flutter) + (15.0 * _e1626)) - (2.0 * t_2)))))));
            }
            float _e1642 = _group_0_binding_0_vs.light.w;
            bool title = (_e1642 == -2.0);
            if (title) {
                float radial = length(delta.xy);
                float _e1662 = _group_0_binding_0_vs.frame.x;
                bend_1 = (((1.16 + (1.66 * smoothstep(0.062, 0.313, radial))) + (1.45 * radial)) + ((0.045 * release) * sin(((1.67 * _e1662) - (4.0 * radial)))));
                float _e1678 = _group_0_binding_0_vs.frame.x;
                sway = ((-0.081 * radial) + ((0.027 * release) * sin(((1.42 * _e1678) - (2.1 * t_2)))));
            }
            float _e1687 = bend_1;
            float c_1 = cos(_e1687);
            float _e1689 = bend_1;
            float s_1 = sin(_e1689);
            float _e1702 = sway;
            sculpt = (tie + vec3(((c_1 * delta.x) + (s_1 * delta.y)), ((c_1 * delta.y) - (s_1 * delta.x)), (delta.z + _e1702)));
            if (title) {
                vec3 _e1706 = sculpt;
                sculpt = (tie + ((_e1706 - tie) * vec3(0.816, 0.692, 0.601)));
            }
            float _e1715 = normal.x;
            float _e1718 = normal.y;
            float _e1722 = normal.y;
            float _e1725 = normal.x;
            float _e1729 = normal.z;
            normal = vec3(((c_1 * _e1715) + (s_1 * _e1718)), ((c_1 * _e1722) - (s_1 * _e1725)), _e1729);
        }
        float heads[8] = float[8](1.182, 1.222, 1.127, 1.224, 1.154, 1.115, 1.162, 1.19);
        float _e1745 = _group_0_binding_0_vs.light.w;
        float growth = (heads[min(id_4, 7u)] * (walk ? 1.027 : ((_e1745 == -2.0) ? 0.929 : 1.0)));
        float _e1755 = sculpt.x;
        float _e1758 = sculpt.y;
        float _e1765 = sculpt.z;
        sculpt = vec3((_e1755 * growth), (2.244 + ((_e1758 - 2.244) * growth)), (_e1765 * growth));
        if (!(walk)) {
            vec3 chin_1 = vec3(0.0, 2.142, 0.0);
            float gain_1 = (1.058 * mix(1.08, 1.04, smoothstep(1.115, 1.224, growth)));
            vec3 _e1781 = sculpt;
            sculpt = (chin_1 + ((_e1781 - chin_1) * gain_1));
        }
    }
    uint _e1785 = mat;
    if ((_e1785 == 1u)) {
        local_65 = (v_5.weights.z == 0.0);
    } else {
        local_65 = false;
    }
    bool _e1795 = local_65;
    if (_e1795) {
        float _e1797 = loc.y;
        float low_1 = (1.0 - smoothstep(1.295, 1.664, _e1797));
        float hems[8] = float[8](-0.043, 0.031, 0.006, 0.094, 0.126, -0.025, 0.079, 0.014);
        float tucked = hems[min(id_4, 7u)];
        float ease[8] = float[8](0.137, 0.042, 0.103, 0.116, -0.008, 0.115, 0.052, 0.103);
        float _e1824 = loc.y;
        float cloth = (1.0 - smoothstep(1.59, 1.8, _e1824));
        bool _e1832 = chestnut(id_4);
        float fullness = (_e1832 ? -0.026 : ease[min(id_4, 7u)]);
        float _e1836 = sculpt.z;
        sculpt.z = (_e1836 * (1.0 + (cloth * fullness)));
        float _e1842 = sculpt.x;
        sculpt.x = (_e1842 * (1.0 + (cloth * (fullness - 0.035))));
        float _e1850 = sculpt.y;
        float _e1852 = loc.z;
        float _e1856 = loc.z;
        sculpt.y = (_e1850 + (low_1 * ((0.054 * _e1852) + (0.015 * sin(((28.0 * _e1856) + float(id_4)))))));
        float _e1868 = sculpt.y;
        sculpt.y = (_e1868 + (low_1 * tucked));
        float _e1874 = loc.z;
        float tug = mix(articulation.x, articulation.y, smoothstep(-0.25, 0.25, _e1874));
        float _e1880 = loc.y;
        float fold_1 = (1.0 - smoothstep(1.344, 1.789, _e1880));
        float _e1887 = sculpt.y;
        float _e1890 = loc.z;
        sculpt.y = (_e1887 + (((tug * fold_1) * (0.043 + (0.135 * abs(_e1890)))) * (1.0 - (0.38 * slide))));
        float _e1904 = sculpt.z;
        float _e1906 = loc.z;
        float _e1913 = loc.y;
        sculpt.z = (_e1904 + ((_e1906 * (0.09 - (0.039 * tug))) * (1.0 - smoothstep(1.535, 1.795, _e1913))));
        float _e1922 = sculpt.x;
        float _e1924 = loc.x;
        sculpt.x = (_e1922 + ((_e1924 * (0.046 - (0.061 * tug))) * fold_1));
        float _e1933 = loc.y;
        float free_1 = (1.0 - smoothstep(1.291, 1.765, _e1933));
        float _e1940 = loc.x;
        float back_1 = (1.0 - smoothstep(-0.228, 0.134, _e1940));
        float load = ((free_1 * (1.0 - (4.6 * max(tucked, 0.0)))) * (walk ? (1.0 - (0.78 * back_1)) : 1.0));
        float z_1 = loc.z;
        float _e1963 = loc.y;
        float ridge = sin((((flutter + (_e1963 * 10.0)) + (z_1 * 13.0)) + (2.0 * trail)));
        float _e1977 = loc.y;
        float _e1985 = loc.x;
        float curl = sin(((((1.73 * flutter) + (_e1977 * 12.0)) - (z_1 * 16.0)) + (_e1985 * 9.0)));
        float sail = (cotton * ((0.69 * ridge) + (0.31 * curl)));
        float plume = (((walk ? 0.0 : play.z) * back_1) * load);
        float swell = (load * (((0.055 * cotton) + (0.1 * sail)) + ((0.095 * z_1) * trail)));
        float _e2012 = sculpt.x;
        float _e2014 = loc.x;
        sculpt.x = (_e2012 + ((_e2014 * swell) - (plume * ((0.084 + (0.033 * ridge)) + (0.027 * lift)))));
        float _e2027 = sculpt.z;
        sculpt.z = (_e2027 + ((z_1 * swell) + (load * (((0.034 * trail) + (0.016 * sail)) - (0.022 * play.w)))));
        float _e2042 = sculpt.y;
        sculpt.y = (_e2042 + ((load * (((0.047 * lift) + ((0.109 * trail) * z_1)) + (0.029 * sail))) + (plume * (0.048 + (0.021 * curl)))));
        float _e2063 = loc.y;
        float _e2068 = loc.x;
        float sway_2 = sin((((0.41 * flutter) + (3.4 * _e2063)) + (4.0 * _e2068)));
        vec2 _e2073 = localAir(b);
        vec3 _e2074 = loc;
        float exposed = smoothstep(-0.14, 0.145, dot(_e2074.xz, _e2073));
        float breeze_2 = ((wind * load) * exposed);
        float _e2083 = sculpt.x;
        sculpt.x = (_e2083 + ((breeze_2 * ((0.089 + (0.033 * sway_2)) + (0.026 * ridge))) * _e2073.x));
        float _e2096 = sculpt.z;
        sculpt.z = (_e2096 + (breeze_2 * (((0.058 + (0.018 * sway_2)) * _e2073.y) + (0.022 * ridge))));
        float _e2109 = sculpt.y;
        sculpt.y = (_e2109 + (breeze_2 * (((0.033 + (0.026 * sway_2)) + ((0.037 * z_1) * ridge)) + (0.015 * curl))));
        float _e2126 = sculpt.x;
        vec2 swing_1 = (drift.xz + (drift.w * vec2(z_1, -(_e2126))));
        float loose_3 = (load * free_1);
        float _e2133 = sculpt.x;
        float _e2138 = loc.x;
        sculpt.x = (_e2133 + ((loose_3 * swing_1.x) * (((swing_1.x * _e2138) > 0.0) ? 1.0 : 0.29)));
        float _e2148 = sculpt.z;
        sculpt.z = (_e2148 + ((loose_3 * swing_1.y) * (((swing_1.y * z_1) > 0.0) ? 1.0 : 0.29)));
        float _e2161 = sculpt.y;
        vec3 _e2163 = loc;
        sculpt.y = (_e2161 + (loose_3 * (drift.y + (0.34 * dot(swing_1, _e2163.xz)))));
        float air = (walk ? 0.0 : play.z);
        float _e2175 = loc.x;
        float panel = (((air * (1.0 - smoothstep(-0.22, -0.036, _e2175))) * free_1) * (1.0 - (3.45 * max(tucked, 0.0))));
        float _e2191 = sculpt.x;
        float _e2195 = loc.y;
        sculpt.x = (_e2191 - (panel * (0.146 + (0.025 * sin(((((1.7 * flutter) + (_e2195 * 7.0)) + (z_1 * 9.0)) + (trail * 0.4)))))));
        float slope = clamp((-(dot(a_1[1].xyz, b[0].xyz)) / max(1e-5, dot(a_1[1].xyz, a_1[1].xyz))), 0.0, 1.0);
        float _e2238 = sculpt.x;
        float edge_1 = ((air * (0.075 + (0.925 * smoothstep(0.05, 0.55, slope)))) * smoothstep(0.245, 0.531, -(_e2238)));
        float _e2247 = sculpt.x;
        float wave_1 = sin(((((1.72 * flutter) + (9.0 * _e2247)) + (z_1 * 9.5)) + (trail * 0.4)));
        float _e2263 = sculpt.x;
        float flag = ((0.7 * wave_1) + (0.3 * sin((((2.72 * flutter) + (_e2263 * 13.0)) - (z_1 * 10.0)))));
        float _e2275 = sculpt.y;
        sculpt.y = (_e2275 + (edge_1 * ((0.036 + (0.051 * flag)) + (0.016 * lift))));
        if (torso) {
            float _e2286 = sculpt.y;
            float _e2290 = sculpt.x;
            float _e2295 = loc.y;
            sculpt.y = (_e2286 + (((0.74 * slope) * min(0.0, _e2290)) * (1.0 - smoothstep(1.3, 1.88, _e2295))));
            float _e2304 = sculpt.z;
            float _e2306 = loc.y;
            sculpt.z = (_e2304 * (1.0 - (0.135 * (1.0 - smoothstep(1.33, 1.68, _e2306)))));
            float room[8] = float[8](1.0, 1.0, 1.0, 0.6, 0.28, 1.0, 0.77, 1.0);
            vec4 _e2333 = _group_0_binding_1_vs.joint[min((base + 4u), 119u)][1];
            vec3 left = _e2333.xyz;
            vec4 _e2342 = _group_0_binding_1_vs.joint[min((base + 7u), 119u)][1];
            vec3 right = _e2342.xyz;
            vec3 axis = (-(a_1[0].xyz) / vec3(max(1e-5, dot(a_1[1].xyz, a_1[1].xyz))));
            vec2 knee = smoothstep(vec2(0.09), vec2(0.99), vec2(dot(left, axis), dot(right, axis)));
            float raise = mix(knee.x, knee.y, smoothstep(-0.097, 0.111, z_1));
            float _e2371 = loc.y;
            float easeUp = ((1.0 - smoothstep(1.27, 2.02, _e2371)) * room[min(id_4, 7u)]);
            float _e2381 = sculpt.y;
            float _e2385 = sculpt.x;
            float _e2392 = loc.x;
            sculpt.y = (_e2381 + (easeUp * (((0.7 * slope) * max(0.0, _e2385)) + ((0.089 * raise) * smoothstep(-0.16, 0.12, _e2392)))));
        }
        vec3 _e2400 = normal;
        vec3 _e2420 = normal;
        normal = normalize((((_e2400 + (load * vec3((0.13 * sail), ((0.23 * sail) - (0.13 * lift)), (0.13 * trail)))) - vec3(0.0, (0.28 * edge_1), 0.0)) + (loose_3 * vec3(swing_1.x, (2.0 * dot(swing_1, _e2420.xz)), swing_1.y))));
        pleat = (load * vec2((sail + ((0.65 * edge_1) * flag)), ((0.64 * trail) + lift)));
        if (walk) {
            local_66 = torso;
        } else {
            local_66 = false;
        }
        bool _e2442 = local_66;
        if (_e2442) {
            float sideMix = smoothstep(-0.12, 0.12, z_1);
            float lagLeg = mix(lag.z, lag.w, sideMix);
            float sideTurn = ((drift.w * 2.6) + (drift.z * 3.4));
            float _e2457 = loc.y;
            float hem_1 = (1.0 - smoothstep(1.28, 1.535, _e2457));
            float _e2464 = loc.x;
            float corner = smoothstep(-0.196, -0.038, _e2464);
            float flutterHem = (hem_1 * corner);
            float gatherLeg = (lagLeg + ((0.52 * trail) * z_1));
            float sweep = (sideTurn - (0.38 * gatherLeg));
            float _e2477 = sculpt.x;
            sculpt.x = (_e2477 + (flutterHem * (((z_1 * sideTurn) + (0.016 * gatherLeg)) + (0.008 * ridge))));
            float _e2488 = sculpt.z;
            sculpt.z = (_e2488 + (flutterHem * (((0.024 * trail) + (0.026 * sweep)) + (0.19 * drift.z))));
            float _e2501 = sculpt.y;
            sculpt.y = (_e2501 + (flutterHem * ((((0.039 * gatherLeg) + ((0.076 * z_1) * trail)) + (0.4 * drift.y)) + (0.01 * curl))));
            vec3 _e2517 = normal;
            normal = normalize((_e2517 + (flutterHem * vec3((0.12 * sweep), (0.24 * gatherLeg), (0.12 * trail)))));
            vec2 _e2528 = pleat;
            pleat = (_e2528 + (flutterHem * vec2((0.64 * gatherLeg), (0.43 * sweep))));
            float _e2537 = sculpt.x;
            float path = (1.54 + (0.55 * _e2537));
            float _e2547 = sculpt.y;
            float _e2550 = sculpt.y;
            float held = (smoothstep((path - 0.149), (path - 0.055), _e2547) * (1.0 - smoothstep(1.683, 1.805, _e2550)));
            vec3 _e2557 = sculpt;
            float radius = length((_e2557.xz / vec2(0.196, 0.271)));
            float over = (radius - 1.0);
            float press = (1.0 / (1.0 + ((held * 0.5) * (over + sqrt(((over * over) + 0.002))))));
            float _e2579 = sculpt.x;
            sculpt.x = (_e2579 * press);
            float _e2582 = sculpt.z;
            sculpt.z = (_e2582 * press);
            float _e2585 = sculpt.z;
            float _e2593 = loc.y;
            float pad = ((1.0 - smoothstep(0.132, 0.256, abs(_e2585))) * (1.0 - smoothstep(1.79, 1.947, _e2593)));
            float _e2601 = sculpt.y;
            float tail = (1.0 - smoothstep(1.158, 1.345, _e2601));
            float _e2618 = sculpt.x;
            float behind = ((-0.163 - (tail * ((0.065 + (0.012 * lift)) + (0.011 * trail)))) - _e2618);
            float _e2621 = sculpt.x;
            sculpt.x = (_e2621 + ((0.5 * pad) * (behind + sqrt(((behind * behind) + 0.00036)))));
        }
    }
    uint _e2633 = mat;
    if ((_e2633 == 2u)) {
        float inseams[8] = float[8](0.066, 0.011, 0.107, -0.02, 0.131, 0.017, 0.108, 0.056);
        trim = inseams[min(id_4, 7u)];
        float _e2648 = loc.y;
        float flare = (1.0 - smoothstep(0.86, 1.22, _e2648));
        float _e2655 = sculpt.x;
        sculpt.x = (_e2655 * (1.0 + (flare * (0.041 + (0.049 * sin((float(id_4) * 2.34)))))));
        float _e2669 = sculpt.y;
        float _e2671 = loc.x;
        float _e2675 = loc.z;
        sculpt.y = (_e2669 + (flare * ((0.113 * _e2671) + (0.013 * sin(((19.0 * _e2675) + float(id_4)))))));
        float _e2687 = sculpt.y;
        float _e2688 = trim;
        float _e2690 = loc.y;
        float _e2697 = loc.y;
        sculpt.y = (_e2687 + (_e2688 * (walk ? (0.53 * (1.0 - smoothstep(0.77, 1.14, _e2697))) : (1.0 - smoothstep(0.85, 1.17, _e2690)))));
        if (!((v_5.position.w == 4.0))) {
            local_67 = (v_5.position.w == 7.0);
        } else {
            local_67 = true;
        }
        bool _e2720 = local_67;
        if (_e2720) {
            float side = ((v_5.position.w == 7.0) ? 1.0 : -1.0);
            float _e2729 = loc.z;
            float lateral = (_e2729 - (side * 0.147));
            float swing_2 = (((0.44 * side) * trail) - ((side > 0.0) ? lag.w : lag.z));
            float _e2743 = loc.y;
            float _e2751 = loc.y;
            float _e2756 = loc.x;
            float ripple_1 = ((smoothstep(0.843, 0.931, _e2743) * cotton) * sin((((((1.22 * flutter) + (9.0 * _e2751)) + (12.0 * _e2756)) + (16.0 * lateral)) + side)));
            float _e2766 = trim;
            float _e2777 = loc.z;
            float loose_4 = ((flare * (1.0 - (0.43 * _e2766))) * (walk ? ((1.0 - v_5.weights.y) * smoothstep(0.001, 0.047, abs(_e2777))) : 1.0));
            float width_1 = ((0.073 * cotton) + (0.052 * ripple_1));
            float _e2792 = sculpt.x;
            float _e2794 = loc.x;
            sculpt.x = (_e2792 + (loose_4 * (((_e2794 * width_1) - (0.021 * swing_2)) - (0.01 * play.x))));
            float _e2806 = sculpt.z;
            sculpt.z = (_e2806 + (loose_4 * ((lateral * width_1) + ((0.008 * side) * lift))));
            float _e2815 = sculpt.y;
            float _e2822 = loc.x;
            sculpt.y = (_e2815 + (loose_4 * ((((0.016 * lift) + (0.011 * ripple_1)) + ((0.092 * _e2822) * swing_2)) + (0.38 * drift.y))));
            vec3 _e2833 = normal;
            normal = normalize((_e2833 + vec3(0.0, (loose_4 * ((0.183 * ripple_1) - (0.094 * swing_2))), 0.0)));
            pleat = (loose_4 * vec2(ripple_1, swing_2));
        }
    }
    vec3 _e2847 = sculpt;
    p_1 = (m * vec4(_e2847, 1.0)).xyz;
    vec3 _e2853 = normal;
    n_1 = normalize((m * vec4(_e2853, 0.0)).xyz);
    if (!((v_5.normal.w == 30.0))) {
        local_68 = (v_5.normal.w == 51.0);
    } else {
        local_68 = true;
    }
    bool _e2872 = local_68;
    if (_e2872) {
        float _e2878 = _group_0_binding_0_vs.light.w;
        local_69 = (_e2878 != -2.0);
    } else {
        local_69 = false;
    }
    bool _e2882 = local_69;
    if (_e2882) {
        mat4x4 ribs = _group_0_binding_1_vs.joint[min((base + 2u), 119u)];
        vec3 _e2890 = p_1;
        vec3 rel = (_e2890 - (ribs * vec4(0.0, 1.9, 0.0, 1.0)).xyz);
        float inv = (1.0 / max(1e-5, dot(ribs[0].xyz, ribs[0].xyz)));
        bool loose_5 = (v_5.normal.w == 51.0);
        float drift_1 = ((loose_5 ? smoothstep(0.24, 0.57, v_5.weights.w) : smoothstep(0.12, 0.45, v_5.weights.w)) * (1.0 - smoothstep(0.19, 0.47, (dot(rel, ribs[1].xyz) * inv))));
        float gap = ((loose_5 ? 0.287 : 0.41) + (dot(rel, ribs[0].xyz) * inv));
        float back_2 = (0.42 * (gap + sqrt(((gap * gap) + 0.01))));
        vec3 _e2948 = p_1;
        p_1 = (_e2948 - (drift_1 * ((ribs[0].xyz * back_2) + (ribs[2].xyz * (((loose_5 ? 0.21 : 0.52) * dot(rel, ribs[2].xyz)) * inv)))));
        float _e2972 = p_1.y;
        float gapY = ((0.092 * length(a_1[1].xyz)) - _e2972);
        float _e2975 = p_1.y;
        p_1.y = (_e2975 + (0.5 * (gapY + sqrt(((gapY * gapY) + 0.0006)))));
    }
    uint _e2984 = mat;
    if ((_e2984 == 2u)) {
        local_70 = !(walk);
    } else {
        local_70 = false;
    }
    bool _e2991 = local_70;
    if (_e2991) {
        float _e2995 = loc.y;
        local_71 = (_e2995 > 0.929);
    } else {
        local_71 = false;
    }
    bool _e2999 = local_71;
    if (_e2999) {
        mat4x4 ribs_1 = _group_0_binding_1_vs.joint[min((base + 2u), 119u)];
        float invScale2_ = (1.0 / max(1e-5, dot(ribs_1[0].xyz, ribs_1[0].xyz)));
        float _e3017 = loc.z;
        float side_1 = sign(_e3017);
        float spread = ((-(side_1) * dot(a_1[1].xyz, ribs_1[2].xyz)) * invScale2_);
        float _e3028 = loc.z;
        float outer = (smoothstep(0.109, 0.235, abs(_e3028)) * smoothstep(0.0, 0.425, spread));
        float _e3038 = loc.y;
        float _e3043 = loc.y;
        float waist = mix(smoothstep(1.08, 1.31, _e3038), smoothstep(1.24, 1.401, _e3043), outer);
        vec3 _e3048 = p_1;
        vec3 _e3049 = sculpt;
        p_1 = mix(_e3048, (ribs_1 * vec4((_e3049 * vec3(0.9, 1.0, 0.9)), 1.0)).xyz, waist);
        vec3 _e3060 = n_1;
        vec3 _e3061 = normal;
        n_1 = normalize(mix(_e3060, (ribs_1 * vec4(_e3061, 0.0)).xyz, waist));
        if (!((v_5.position.w == 4.0))) {
            local_72 = (v_5.position.w == 7.0);
        } else {
            local_72 = true;
        }
        bool _e3080 = local_72;
        if (_e3080) {
            float _e3082 = loc.y;
            float fullness_1 = ((outer * smoothstep(1.02, 1.2, _e3082)) * (1.0 - waist));
            vec3 _e3090 = p_1;
            p_1 = (_e3090 + (fullness_1 * (((0.024 * side_1) * b[2].xyz) + (0.018 * b[1].xyz))));
            float raise_1 = (-(dot(a_1[1].xyz, ribs_1[0].xyz)) * invScale2_);
            float _e3111 = loc.x;
            float front = ((smoothstep(-0.041, 0.14, _e3111) * smoothstep(0.06, 0.64, raise_1)) * (1.0 - outer));
            float _e3123 = loc.y;
            float t_3 = clamp(((_e3123 - 0.929) / 0.428), 0.0, 1.0);
            float _e3132 = sculpt.x;
            float _e3133 = trim;
            float _e3139 = sculpt.z;
            vec3 cuff = (a_1 * vec4(_e3132, (0.976 + (0.63 * _e3133)), _e3139, 1.0)).xyz;
            float _e3145 = sculpt.x;
            float _e3149 = sculpt.z;
            vec3 belt = (ribs_1 * vec4((_e3145 * 0.94), 1.407, (0.9 * _e3149), 1.0)).xyz;
            vec3 arc = (mix(cuff, belt, t_3) + (((0.278 * t_3) * (1.0 - t_3)) * b[1].xyz));
            vec3 _e3167 = p_1;
            float _e3169 = loc.y;
            p_1 = mix(_e3167, arc, (front * (1.0 - smoothstep(1.27, 1.402, _e3169))));
        }
    } else {
        uint _e3177 = mat;
        if ((_e3177 == 34u)) {
            vec3 _e3180 = p_1;
            float _e3184 = loc.y;
            p_1 = (_e3180 + (b[1].xyz * ((0.052 * smoothstep(1.86, 2.06, _e3184)) * clavicle)));
        } else {
            uint _e3193 = mat;
            if ((_e3193 == 1u)) {
                local_73 = (v_5.weights.z == 0.0);
            } else {
                local_73 = false;
            }
            bool _e3203 = local_73;
            if (_e3203) {
                float _e3207 = loc.y;
                local_74 = (_e3207 > 1.51);
            } else {
                local_74 = false;
            }
            bool _e3211 = local_74;
            if (_e3211) {
                float _e3213 = loc.z;
                float _e3219 = loc.x;
                float side_2 = (smoothstep(0.098, 0.206, abs(_e3213)) * (1.0 - (0.69 * smoothstep(0.071, 0.15, abs(_e3219)))));
                float _e3230 = loc.y;
                float gather = smoothstep(1.51, 1.817, _e3230);
                float _e3235 = loc.z;
                float _e3241 = loc.x;
                float _e3250 = loc.y;
                float _e3256 = loc.y;
                float gusset = (((smoothstep(0.119, 0.176, abs(_e3235)) * (1.0 - smoothstep(0.043, 0.17, abs(_e3241)))) * smoothstep(1.52, 1.783, _e3250)) * (1.0 - smoothstep(1.79, 1.933, _e3256)));
                float _e3264 = loc.y;
                float top = smoothstep(1.966, 2.068, _e3264);
                float _e3269 = loc.z;
                float _e3275 = loc.y;
                float collar = (smoothstep(0.097, 0.183, abs(_e3269)) * (1.0 - smoothstep(2.077, 2.102, _e3275)));
                float raise_2 = mix(((0.069 * side_2) * gather), (0.053 * collar), top);
                vec3 _e3288 = p_1;
                p_1 = (_e3288 + (b[1].xyz * ((raise_2 * clavicle) - (slackY * gusset))));
                vec3 _e3296 = p_1;
                float _e3300 = loc.z;
                p_1 = (_e3296 + (((b[2].xyz * sign(_e3300)) * slackZ) * gusset));
            } else {
                uint _e3306 = mat;
                if ((_e3306 == 1u)) {
                    local_75 = (v_5.weights.z > 0.0);
                } else {
                    local_75 = false;
                }
                bool _e3316 = local_75;
                if (_e3316) {
                    float _e3318 = loc.z;
                    float side_3 = sign(_e3318);
                    float u = v_5.weights.z;
                    float t_4 = min(1.0, u);
                    float scale = length(a_1[1].xyz);
                    vec3 outward = (normalize(a_1[2].xyz) * side_3);
                    vec3 direction = -(normalize(b[1].xyz));
                    vec3 socket = (b * vec4(0.0, 1.948, (0.317 * side_3), 1.0)).xyz;
                    float steep = (1.0 - smoothstep(0.22, 0.72, dot(outward, direction)));
                    vec3 rim = (a_1 * vec4(0.0, (1.925 + (0.055 * clavicle)), ((0.196 - ((0.059 * steep) * clavicle)) * side_3), 1.0)).xyz;
                    float ca = v_5.weights.w;
                    float sa = ((2.0 * v_5.weights.y) - 1.0);
                    float sleeve = lengths[min(id_4, 7u)];
                    float hang = ((((0.022 * ca) + (sa * (0.012 - (0.073 * clavicle)))) - (0.009 * clavicle)) + 0.009);
                    float sleeveLag = ((side_3 > 0.0) ? lag.y : lag.x);
                    float swish = (((0.55 * side_3) * trail) + sleeveLag);
                    float flap = (cotton * sin(((((1.34 * flutter) + (3.8 * ca)) - (2.5 * sa)) + side_3)));
                    float flutterEdge = (((hang + ((0.019 + (0.008 * wind)) * flap)) + ((0.018 * ca) * swish)) - (0.015 * lift));
                    float gather_1 = (slide * (((0.012 * sa) - ((0.011 * ca) * side_3)) + (0.009 * sleeveLag)));
                    float roll = (slide * smoothstep(0.3, 0.85, clavicle));
                    float edgeTurn = (roll * ((0.043 - ((0.027 * sa) * sa)) - (0.009 * sa)));
                    vec3 cuff_1 = (socket - (b[1].xyz * max(0.083, ((((sleeve - travel) + gather_1) + edgeTurn) + (flutterEdge * (1.0 - (0.79 * slide)))))));
                    vec3 center = mix(mix(rim, socket, t_4), mix(socket, cuff_1, t_4), t_4);
                    vec3 axis_1 = normalize(mix(outward, direction, t_4));
                    vec3 spoke = normalize(((a_1[0].xyz * ca) + (a_1[1].xyz * sa)));
                    vec3 end = (spoke - ((outward + direction) * (dot(spoke, direction) / (1.0 + dot(outward, direction)))));
                    vec3 radial_1 = (spoke - ((outward + axis_1) * (dot(spoke, axis_1) / (1.0 + dot(outward, axis_1)))));
                    float inside = smoothstep(0.17, 0.83, dot(spoke, direction));
                    float loose_6 = smoothstep(0.227, 0.36, sleeve);
                    float fold_2 = ((0.005 * sin((((8.0 * ca) + (7.0 * sa)) + (5.0 * t_4)))) + (0.004 * sin((((9.0 * sa) - (3.0 * t_4)) + side_3))));
                    float flounce = smoothstep(0.57, 0.985, t_4);
                    float puff = (((0.011 * flap) + (0.009 * cotton)) + ((0.012 * ca) * swish));
                    float tucked_1 = (1.0 - smoothstep(0.18, 0.69, clavicle));
                    float underside = smoothstep(-0.065, 0.91, -(sa));
                    float ridge_1 = (((t_4 + (0.076 * ca)) - (0.047 * sa)) + ((0.04 * slide) * swish));
                    float bunch = ((slide * smoothstep(0.34, 0.64, ridge_1)) * (1.0 - smoothstep(0.65, 0.864, ridge_1)));
                    float settle = ((tucked_1 * smoothstep(0.06, 0.31, t_4)) * (1.0 - smoothstep(0.62, 0.99, t_4)));
                    float r_1 = (((((mix(0.134, (0.105 + (0.009 * loose_6)), smoothstep(0.18, 0.69, t_4)) - (0.011 * settle)) + ((0.008 + ((0.006 - (0.024 * tucked_1)) * underside)) * smoothstep(0.06, 0.54, t_4))) + (fold_2 * smoothstep(0.11, 0.6, t_4))) + ((((0.006 + (0.008 * loose_6)) + puff) - (0.021 * roll)) * flounce)) + (0.015 * bunch));
                    pleat = (vec2(flap, swish) * t_4);
                    vec3 curve = (center + (radial_1 * (r_1 * scale)));
                    vec3 chord = mix((rim + (spoke * (0.131 * scale))), (cuff_1 + (end * (r_1 * scale))), t_4);
                    p_1 = mix(curve, chord, (inside * 0.91));
                    float drapeWeight = (underside * (1.0 - smoothstep(0.025, 0.95, t_4)));
                    vec3 _e3630 = p_1;
                    p_1 = (_e3630 + (drapeWeight * (((a_1[2].xyz * side_3) * slackZ) - (a_1[1].xyz * slackY))));
                    vec3 _e3641 = normal;
                    vec3 shoulder = normalize((a_1 * vec4(_e3641, 0.0)).xyz);
                    float pinch = (bunch * (smoothstep(0.51, 0.729, ridge_1) - 0.45));
                    vec3 drape = normalize((radial_1 + (((0.102 - ((0.29 + (5.0 * puff)) * flounce)) + (0.85 * pinch)) * axis_1)));
                    n_1 = normalize(mix(shoulder, drape, smoothstep(0.09, 0.48, t_4)));
                    if ((u > 1.0)) {
                        p_1 = (cuff_1 + (scale * ((end * 0.071) - (direction * 0.014))));
                        n_1 = direction;
                    }
                    vec3 _e3680 = p_1;
                    p_1 = (_e3680 + ((outward * (((scale * tucked_1) * t_4) * 0.004)) - (a_1[1].xyz * ((0.016 * settle) * max(sa, 0.0)))));
                    vec3 _e3696 = p_1;
                    p_1 = (_e3696 + (a_1[0].xyz * (((0.018 * sleeveLag) * t_4) * t_4)));
                    float _e3706 = p_1.y;
                    p_1.y = (_e3706 - ((((scale * slide) * t_4) * t_4) * ((0.012 + (0.012 * (1.0 - abs(direction.y)))) + (0.006 * ca))));
                } else {
                    uint _e3723 = mat;
                    if ((_e3723 == 0u)) {
                        if (!((v_5.position.w == 4.0))) {
                            local_77 = (v_5.position.w == 7.0);
                        } else {
                            local_77 = true;
                        }
                        bool _e3740 = local_77;
                        local_76 = _e3740;
                    } else {
                        local_76 = false;
                    }
                    bool _e3742 = local_76;
                    if (_e3742) {
                        local_78 = (v_5.weights.z > 0.0);
                    } else {
                        local_78 = false;
                    }
                    bool _e3750 = local_78;
                    if (_e3750) {
                        vec3 axis_2 = m[0].xyz;
                        float _e3754 = sculpt.x;
                        float front_1 = max(0.0, _e3754);
                        vec3 _e3757 = p_1;
                        float _e3767 = sculpt.x;
                        p_1 = (_e3757 + ((v_5.weights.z * (a_1[1].xyz - b[1].xyz)) * (1.0 - smoothstep(-0.045, 0.049, _e3767))));
                        vec3 _e3775 = p_1;
                        p_1 = (_e3775 + (front_1 * ((normalize(axis_2) * length(a_1[0].xyz)) - axis_2)));
                    } else {
                        uint _e3784 = mat;
                        if ((_e3784 == 0u)) {
                            local_79 = !(carrying);
                        } else {
                            local_79 = false;
                        }
                        bool _e3791 = local_79;
                        if (_e3791) {
                            local_80 = (v_5.weights.w < -1.0);
                        } else {
                            local_80 = false;
                        }
                        bool _e3799 = local_80;
                        if (_e3799) {
                            local_81 = (v_5.position.w >= 11.0);
                        } else {
                            local_81 = false;
                        }
                        bool _e3807 = local_81;
                        if (_e3807) {
                            float _e3811 = _group_0_binding_0_vs.light.w;
                            float _e3820 = loc.z;
                            float grip = mix(((_e3811 == -2.0) ? 0.0 : 0.22), 0.949, ((_e3820 > 0.0) ? articulation.w : articulation.z));
                            vec3 curl_1 = (vec3(((0.2 * v_5.weights.y) - 0.1), v_5.weights.z, (v_5.weights.w + 2.0)) * vec3(1.125, 1.09, 1.109));
                            vec3 _e3844 = p_1;
                            p_1 = (_e3844 + (a_1 * vec4((curl_1 * grip), 0.0)).xyz);
                        } else {
                            uint _e3851 = mat;
                            if ((_e3851 == 0u)) {
                                if (!((v_5.position.w == 10.0))) {
                                    local_83 = (v_5.position.w == 12.0);
                                } else {
                                    local_83 = true;
                                }
                                bool _e3868 = local_83;
                                local_82 = _e3868;
                            } else {
                                local_82 = false;
                            }
                            bool _e3870 = local_82;
                            if (_e3870) {
                                local_84 = (v_5.weights.z > 0.0);
                            } else {
                                local_84 = false;
                            }
                            bool _e3878 = local_84;
                            if (_e3878) {
                                vec3 axis_3 = m[0].xyz;
                                vec3 _e3881 = p_1;
                                float _e3891 = loc.x;
                                p_1 = (_e3881 + ((v_5.weights.z * (a_1[1].xyz - b[1].xyz)) * smoothstep(-0.042, 0.045, _e3891)));
                                vec3 _e3897 = p_1;
                                float _e3899 = loc.x;
                                p_1 = (_e3897 + (min(0.0, _e3899) * ((normalize(axis_3) * length(a_1[0].xyz)) - axis_3)));
                            }
                        }
                    }
                }
            }
        }
    }
    vec3 _e3910 = p_1;
    vec4 _e3911 = project(_e3910);
    vec3 _e3912 = n_1;
    vec3 _e3913 = p_1;
    vec3 _e3914 = loc;
    uint _e3915 = mat;
    vec2 _e3919 = pleat;
    return Lit(_e3911, _e3912, _e3913, _e3914, uvec2(id_4, _e3915), v_5.weights.zw, _e3919);
}

vec3 primary(float moon) {
    return normalize(mix(SUN, NORTH, moon));
}

float rake(vec3 n_2, float moon_1) {
    vec3 _e2 = primary(moon_1);
    return max(dot(n_2, _e2), ((moon_1 * dot(n_2, vec3(-0.5535889, 0.7908413, -0.26097766))) - 0.14));
}

void main() {
    PackedVertex v = PackedVertex(_p2vs_location0, _p2vs_location1, _p2vs_location2, _p2vs_location3, _p2vs_location4);
    Lit out_ = Lit(vec4(0.0), vec3(0.0), vec3(0.0), vec3(0.0), uvec2(0u), vec2(0.0), vec2(0.0));
    bool local = false;
    bool local_1 = false;
    float size = 0.0;
    bool local_2 = false;
    bool local_3 = false;
    bool local_4 = false;
    bool local_5 = false;
    bool local_6 = false;
    bool local_7 = false;
    bool local_8 = false;
    bool local_9 = false;
    bool local_10 = false;
    bool local_11 = false;
    bool local_12 = false;
    Vertex _e1 = expandVertex(v);
    Lit _e2 = pose(_e1);
    out_ = _e2;
    uint k = out_.item.y;
    vec3 n_3 = out_.normal;
    vec3 q_2 = out_.local;
    float moon_2 = _group_0_binding_0_vs.frame.w;
    float _e18 = _group_0_binding_0_vs.projection.y;
    float _e22 = _group_0_binding_0_vs.projection.z;
    float distant = (1.0 - smoothstep(0.258, 0.585, (_e18 / _e22)));
    float _e29 = rake(n_3, moon_2);
    float shade = (1.0 - smoothstep(-0.29, 0.61, _e29));
    float phase = dot(q_2, vec3(7.0, 13.0, -11.0));
    float pressure = ((1.0 + (0.121 * sin(phase))) + (0.074 * sin((phase * 2.85))));
    if (!((q_2.y < 0.191))) {
        if ((q_2.y < 1.16)) {
            local_1 = (abs(q_2.z) > 0.255);
        } else {
            local_1 = false;
        }
        bool _e67 = local_1;
        local = _e67;
    } else {
        local = true;
    }
    bool thin = local;
    size = (thin ? 0.44 : 1.0);
    if ((k == 0u)) {
        float _e80 = out_.uv.y;
        local_2 = (_e80 < -1.0);
    } else {
        local_2 = false;
    }
    bool _e84 = local_2;
    if (_e84) {
        size = 0.1;
    }
    if ((k == 1u)) {
        float _e90 = out_.uv.x;
        if ((_e90 > 0.0)) {
            float _e93 = size;
            float _e96 = out_.uv.x;
            size = (_e93 * smoothstep(0.1, 0.58, _e96));
        } else {
            float rim_1 = (smoothstep(1.71, 1.79, q_2.y) * (1.0 - smoothstep(2.05, 2.096, q_2.y)));
            float _e112 = size;
            size = (_e112 * (1.0 - (rim_1 * smoothstep(0.103, 0.162, abs(q_2.z)))));
        }
    }
    if (!((k == 7u))) {
        local_3 = (k == 18u);
    } else {
        local_3 = true;
    }
    bool _e130 = local_3;
    if (_e130) {
        float _e133 = out_.uv.x;
        size = ((0.42 * (1.0 - (0.46 * _e133))) + (distant * 0.085));
    }
    if (!((k == 20u))) {
        local_4 = (k == 13u);
    } else {
        local_4 = true;
    }
    bool _e151 = local_4;
    if (!(_e151)) {
        local_5 = (k == 5u);
    } else {
        local_5 = true;
    }
    bool _e158 = local_5;
    if (_e158) {
        size = 0.046;
    }
    if ((k >= 35u)) {
        local_6 = (k <= 38u);
    } else {
        local_6 = false;
    }
    bool _e167 = local_6;
    if (_e167) {
        size = 0.19;
    }
    if ((k >= 40u)) {
        if (!((k == 45u))) {
            local_7 = (k == 43u);
        } else {
            local_7 = true;
        }
        bool _e179 = local_7;
        size = (_e179 ? 0.039 : 0.36);
    }
    if (!((k == 34u))) {
        local_8 = (k == 39u);
    } else {
        local_8 = true;
    }
    bool _e191 = local_8;
    if (_e191) {
        size = 0.61;
    }
    float _e196 = _group_0_binding_0_vs.light.w;
    float thick = (((((_e196 == -2.0) ? 1.66 : 1.0) * (0.0049 + (0.0101 * distant))) * (0.67 + (0.59 * shade))) * pressure);
    float _e216 = _group_0_binding_1_vs.lineup.x;
    if ((_e216 >= 0.0)) {
        local_9 = (k < 32u);
    } else {
        local_9 = false;
    }
    bool _e224 = local_9;
    if (_e224) {
        uint _e229 = out_.item.x;
        float _e234 = _group_0_binding_0_vs.light.w;
        local_10 = (float(_e229) == _e234);
    } else {
        local_10 = false;
    }
    bool selected = local_10;
    if (!((k == 7u))) {
        local_11 = (k == 18u);
    } else {
        local_11 = true;
    }
    bool _e246 = local_11;
    if (!(_e246)) {
        local_12 = (k == 0u);
    } else {
        local_12 = true;
    }
    bool _e253 = local_12;
    float accent = (_e253 ? 0.32 : 1.0);
    float _e257 = size;
    float _e262 = _group_0_binding_0_vs.ball.w;
    float offset = ((thick * _e257) + (selected ? ((0.016 + (0.009 * _e262)) * accent) : 0.0));
    vec3 _e273 = out_.world;
    vec3 _e275 = out_.normal;
    vec4 _e278 = project((_e273 + (_e275 * offset)));
    out_.position = _e278;
    float _e281 = out_.position.z;
    float _e284 = out_.position.w;
    float _e289 = out_.position.w;
    out_.position.z = (_e281 + ((4.3e-5 * _e284) + (selected ? (0.47 / _e289) : 0.0)));
    Lit _e296 = out_;
    gl_Position = _e296.position;
    _vs2fs_location0 = _e296.normal;
    _vs2fs_location1 = _e296.world;
    _vs2fs_location2 = _e296.local;
    _vs2fs_location3 = _e296.item;
    _vs2fs_location4 = _e296.uv;
    _vs2fs_location5 = _e296.fold;
    gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
    return;
}

