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
layout(std140) uniform Pose_block_0Vertex { Pose _group_0_binding_0_vs; };

layout(location = 0) in vec3 _p2vs_location0;
layout(location = 1) in vec3 _p2vs_location1;
layout(location = 2) in vec4 _p2vs_location2;
smooth out vec3 _vs2fs_location0;
smooth out vec4 _vs2fs_location1;
smooth out vec3 _vs2fs_location2;
smooth out vec2 _vs2fs_location3;

vec2 fingerFlex(float y) {
    vec4 radius = vec4(12.0, 19.0, 24.0, 36.0);
    vec4 dist = (vec4(y) - vec4(50.0, 132.0, 222.0, 363.0));
    vec4 t = clamp(((dist + radius) / (2.0 * radius)), vec4(0.0), vec4(1.0));
    vec4 weights = vec4(0.55, 0.68, -0.23, -1.0);
    vec4 travel = (((((radius * t) * t) * t) * (vec4(2.0) - t)) + max((dist - radius), vec4(0.0)));
    return vec2(dot(travel, weights), dot(((t * t) * (vec4(3.0) - (2.0 * t))), weights));
}

vec3 turn(vec3 p, vec2 yaw) {
    float x = ((p.x * yaw.y) + (p.z * yaw.x));
    float z = ((p.z * yaw.y) - (p.x * yaw.x));
    float _e20 = _group_0_binding_0_vs.lean.y;
    float _e25 = _group_0_binding_0_vs.lean.x;
    float y_1 = ((p.y * _e20) + (z * _e25));
    float _e31 = _group_0_binding_0_vs.lean.w;
    float _e36 = _group_0_binding_0_vs.lean.z;
    float _e42 = _group_0_binding_0_vs.lean.z;
    float _e47 = _group_0_binding_0_vs.lean.w;
    float _e53 = _group_0_binding_0_vs.lean.y;
    float _e59 = _group_0_binding_0_vs.lean.x;
    return vec3(((x * _e31) - (y_1 * _e36)), ((x * _e42) + (y_1 * _e47)), ((z * _e53) - (p.y * _e59)));
}

Surface place(vec3 xyz_1, vec3 n_1, vec4 c_1) {
    bool local_3 = false;
    bool local_4 = false;
    Surface o_1 = Surface(vec4(0.0), vec3(0.0), vec4(0.0), vec3(0.0), vec2(0.0));
    vec3 v = vec3(0.0);
    vec3 normal = vec3(0.0);
    bool local_5 = false;
    bool local_6 = false;
    vec2 p_1 = vec2(0.0);
    bool local_7 = false;
    bool local_8 = false;
    vec3 model = vec3(0.0);
    vec3 p_2 = vec3(0.0);
    bool local_9 = false;
    bool local_10 = false;
    bool local_11 = false;
    bool local_12 = false;
    float part = floor((c_1.w / 16.0));
    if (!((part == 1.0))) {
        local_3 = (part == 3.0);
    } else {
        local_3 = true;
    }
    bool _e15 = local_3;
    if (!(_e15)) {
        local_4 = (part == 4.0);
    } else {
        local_4 = true;
    }
    bool door = local_4;
    vec4 _e25 = _group_0_binding_0_vs.turns;
    vec4 _e29 = _group_0_binding_0_vs.turns;
    vec2 yaw_1 = (door ? _e29.zw : _e25.xy);
    if ((part == 5.0)) {
        float aspect = _group_0_binding_0_vs.motion.w;
        float size = min((aspect / 1.777778), 1.18);
        float _e46 = _group_0_binding_0_vs.display.w;
        float floorY = mix(422.0, 498.0, _e46);
        float x_1 = (xyz_1.x * size);
        float y_2 = (((xyz_1.y - floorY) * size) + 450.0);
        o_1.clip = vec4((x_1 / (450.0 * aspect)), (-(y_2) / 450.0), (0.91 - (xyz_1.z / 8000.0)), 1.0);
        o_1.normal = n_1;
        o_1.pigment = vec4(c_1.xyz, (c_1.w - 80.0));
        o_1.local = xyz_1;
        Surface _e79 = o_1;
        return _e79;
    }
    v = xyz_1;
    normal = n_1;
    if ((part >= 8.0)) {
        local_5 = (part <= 10.0);
    } else {
        local_5 = false;
    }
    bool folded = local_5;
    if (!((part == 2.0))) {
        local_6 = folded;
    } else {
        local_6 = true;
    }
    bool pointing = local_6;
    if (pointing) {
        if (folded) {
            float j = (part - 8.0);
            float ring = (64.0 * fract(c_1.w));
            float y_3 = (235.0 + (25.0 * j));
            float w = (167.0 + (6.0 * j));
            float reach = (1.0 - (j * 0.09));
            float _e118 = _group_0_binding_0_vs.keys.x;
            float _e122 = _group_0_binding_0_vs.keys.y;
            float squeeze = clamp(((_e118 + _e122) * 0.035), 0.0, 1.0);
            float _e132 = _group_0_binding_0_vs.motion.x;
            float follow = (((0.065 * sin(((_e132 * 12.0) - (j * 0.58)))) + (0.08 * squeeze)) + (0.022 * j));
            float tip = ((smoothstep(14.0, 18.0, ring) * follow) * 0.57);
            float mid = ((smoothstep(9.0, 13.0, ring) * follow) * 0.92);
            float base = ((smoothstep(4.0, 8.0, ring) * follow) * 0.54);
            vec2 distal = vec2((111.0 - w), (y_3 - (35.0 * reach)));
            vec2 proximal = vec2((56.0 - w), (y_3 - (64.0 * reach)));
            vec2 knuckle = vec2(-(w), y_3);
            vec3 _e179 = v;
            p_1 = _e179.xy;
            vec2 _e182 = p_1;
            float _e185 = p_1.y;
            float _e188 = p_1.x;
            p_1 = (_e182 + (tip * vec2((distal.y - _e185), (_e188 - distal.x))));
            vec2 _e194 = p_1;
            float _e197 = p_1.y;
            float _e200 = p_1.x;
            p_1 = (_e194 + (mid * vec2((proximal.y - _e197), (_e200 - proximal.x))));
            vec2 _e206 = p_1;
            float _e209 = p_1.y;
            float _e212 = p_1.x;
            p_1 = (_e206 + (base * vec2((knuckle.y - _e209), (_e212 - knuckle.x))));
            vec2 _e218 = p_1;
            float _e220 = v.z;
            v = vec3(_e218, _e220);
            normal = normalize((n_1 + (((tip + mid) + base) * vec3(-(n_1.y), n_1.x, 0.0))));
        }
        float bend = _group_0_binding_0_vs.finger.w;
        float _e237 = v.y;
        vec2 _e238 = fingerFlex(_e237);
        float _e240 = v.x;
        v.x = (_e240 - (bend * _e238.x));
        float t_1 = clamp(((xyz_1.y - 485.0) / 1150.0), 0.0, 1.0);
        float _e255 = _group_0_binding_0_vs.finger.z;
        float _e259 = _group_0_binding_0_vs.display.x;
        float arc = (0.68 * (_e255 - (0.33 * _e259)));
        float _e266 = v.z;
        v.z = (_e266 - (((arc * t_1) * t_1) * (3.0 - (2.0 * t_1))));
        vec3 _e275 = normal;
        float _e279 = normal.x;
        float _e288 = normal.z;
        normal = normalize((_e275 + vec3(0.0, (((bend * _e238.y) * _e279) + ((((arc * 0.0052173915) * t_1) * (1.0 - t_1)) * _e288)), 0.0)));
        vec3 _e296 = v;
        vec4 _e299 = _group_0_binding_0_vs.finger;
        v = (_e296 + _e299.xyz);
    } else {
        if (!((part == 6.0))) {
            local_7 = (part == 7.0);
        } else {
            local_7 = true;
        }
        bool _e310 = local_7;
        if (_e310) {
            float _e312 = v.x;
            float _e316 = _group_0_binding_0_vs.keys.x;
            float _e320 = _group_0_binding_0_vs.keys.y;
            v.x = (_e312 + ((part == 7.0) ? _e320 : _e316));
        } else {
            if (!((part == 3.0))) {
                local_8 = (part == 4.0);
            } else {
                local_8 = true;
            }
            bool _e333 = local_8;
            if (_e333) {
                float _e337 = _group_0_binding_0_vs.keys.z;
                float away = (1.0 - _e337);
                float _e343 = _group_0_binding_0_vs.motion.w;
                float phone = (1.0 - smoothstep(0.56, 1.0, _e343));
                vec3 under = (away * vec3(89.0, 656.0, 273.0));
                vec3 outside = vec3((89.0 * away), (((656.0 * away) * away) * away), (318.0 * smoothstep(0.0, 0.69, away)));
                vec3 _e366 = v;
                v = (_e366 + mix(under, outside, phone));
            }
        }
    }
    float _e372 = _group_0_binding_0_vs.motion.x;
    float curl = ((part == 4.0) ? ((1.0 - smoothstep(-0.8, -0.52, _e372)) * (1.0 - smoothstep(158.0, 319.0, xyz_1.y))) : 0.0);
    vec3 follow_1 = (vec3(0.0, 6.0, 4.0) * curl);
    float squeeze_1 = ((abs((c_1.w - 1.5)) < 1.0) ? (1.0 - smoothstep(194.0, 414.0, xyz_1.x)) : 0.0);
    float _e411 = _group_0_binding_0_vs.motion.x;
    float _e420 = _group_0_binding_0_vs.motion.x;
    float bend_1 = ((9.0 * smoothstep(-0.68, -0.41, _e411)) - (6.0 * smoothstep(-0.37, 0.11, _e420)));
    vec3 _e427 = v;
    model = ((_e427 + follow_1) + ((vec3(-0.35, 1.0, 0.0) * bend_1) * squeeze_1));
    if (door) {
        float _e438 = model.z;
        model.z = (_e438 + 28.0);
    }
    vec3 _e441 = model;
    vec3 _e442 = turn(_e441, yaw_1);
    p_2 = _e442;
    if (door) {
        vec3 _e444 = p_2;
        vec4 _e451 = _group_0_binding_0_vs.turns;
        vec3 _e453 = turn(vec3(-23.0, 0.0, -6.0), _e451.xy);
        p_2 = (_e444 + _e453);
    }
    vec3 _e456 = p_2;
    vec4 _e460 = _group_0_binding_0_vs.fit;
    vec4 _e465 = _group_0_binding_0_vs.fit;
    float _e469 = p_2.z;
    o_1.clip = vec4(((_e456.xy * _e460.xy) + _e465.zw), (0.5 - (_e469 / 6000.0)), 1.0);
    vec3 _e477 = p_2;
    float _e485 = p_2.z;
    float _e491 = _group_0_binding_0_vs.motion.z;
    o_1.field = (((_e477.xy * 0.44) + (vec2(0.13, 0.08) * _e485)) + vec2(0.0, (133.0 * (1.0 - _e491))));
    if (pointing) {
        float _e504 = _group_0_binding_0_vs.keys.w;
        local_9 = (_e504 == 0.0);
    } else {
        local_9 = false;
    }
    bool _e508 = local_9;
    if (!(_e508)) {
        if (!((part == 3.0))) {
            local_11 = (part == 4.0);
        } else {
            local_11 = true;
        }
        bool _e520 = local_11;
        if (_e520) {
            float _e526 = _group_0_binding_0_vs.keys.z;
            local_12 = (_e526 == 0.0);
        } else {
            local_12 = false;
        }
        bool _e530 = local_12;
        local_10 = _e530;
    } else {
        local_10 = true;
    }
    bool _e532 = local_10;
    if (_e532) {
        o_1.clip = vec4(3.0, 3.0, 0.5, 1.0);
    }
    vec3 _e540 = normal;
    vec3 _e541 = turn(_e540, yaw_1);
    o_1.normal = _e541;
    o_1.pigment = vec4(c_1.xyz, (folded ? 1.0 : (c_1.w - (16.0 * part))));
    vec3 _e552 = v;
    o_1.local = _e552;
    Surface _e553 = o_1;
    return _e553;
}

void main() {
    vec3 xyz = _p2vs_location0;
    vec3 n = _p2vs_location1;
    vec4 c = _p2vs_location2;
    Surface o = Surface(vec4(0.0), vec3(0.0), vec4(0.0), vec3(0.0), vec2(0.0));
    bool local = false;
    bool local_1 = false;
    vec2 scale = vec2(0.0);
    bool local_2 = false;
    Surface _e3 = place(xyz, n, c);
    o = _e3;
    float _e7 = o.pigment.w;
    int k = int((_e7 + 0.5));
    vec3 _e12 = o.normal;
    float key = dot(_e12, vec3(-0.51, -0.78, 0.35));
    float pressure = ((1.0 - (0.34 * key)) * (0.95 + (0.09 * sin(dot(xyz, vec3(0.023, 0.031, 0.012))))));
    float thin = ((uint((k - 1)) < 2u) ? 0.74 : 1.0);
    float _e44 = _group_0_binding_0_vs.motion.y;
    if (!((k == 3))) {
        local = (k == 7);
    } else {
        local = true;
    }
    bool _e57 = local;
    if (!(_e57)) {
        local_1 = (k == 9);
    } else {
        local_1 = true;
    }
    bool _e64 = local_1;
    float size_1 = (((_e64 ? 0.0 : (3.2 - (0.88 * _e44))) * thin) * pressure);
    vec4 _e71 = _group_0_binding_0_vs.fit;
    scale = _e71.xy;
    if ((c.w >= 80.0)) {
        local_2 = (c.w < 96.0);
    } else {
        local_2 = false;
    }
    bool _e83 = local_2;
    if (_e83) {
        float ratio = _group_0_binding_0_vs.motion.w;
        float h = (min((ratio / 1.777778), 1.18) / 450.0);
        scale = vec2((h / ratio), -(h));
    }
    float _e99 = o.normal.z;
    float bias = ((k == 4) ? 0.014 : max(0.0018, (size_1 / (6000.0 * max(0.031, abs(_e99))))));
    vec4 _e113 = o.clip;
    vec2 _e114 = scale;
    vec3 _e116 = o.normal;
    o.clip = (_e113 + vec4(((_e114 * _e116.xy) * size_1), ((k == 12) ? 0.005 : bias), 0.0));
    Surface _e127 = o;
    gl_Position = _e127.clip;
    _vs2fs_location0 = _e127.normal;
    _vs2fs_location1 = _e127.pigment;
    _vs2fs_location2 = _e127.local;
    _vs2fs_location3 = _e127.field;
    gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
    return;
}

