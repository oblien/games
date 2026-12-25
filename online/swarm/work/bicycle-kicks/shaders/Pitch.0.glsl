#version 300 es

precision highp float;
precision highp int;

uniform uint naga_vs_first_instance;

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
    vec4 spin;
    vec4 marks[4];
    vec4 footprint;
    vec4 contacts;
};
struct Facet {
    vec4 position;
    vec3 pos;
    vec2 uv;
    uint kind;
    vec4 tint;
    float streetShift;
};
const vec3 SUN_DIRECTION = vec3(-1.56, 1.0, -0.88);

layout(std140) uniform Lens_block_0Vertex { Lens _group_0_binding_0_vs; };

layout(location = 0) in vec3 _p2vs_location0;
layout(location = 1) in vec3 _p2vs_location1;
layout(location = 2) in vec4 _p2vs_location2;
smooth out vec3 _vs2fs_location0;
smooth out vec2 _vs2fs_location1;
flat out uint _vs2fs_location2;
flat out vec4 _vs2fs_location3;
flat out float _vs2fs_location4;

bool closeNet() {
    bool local = false;
    float _e3 = _group_0_binding_0_vs.impact.x;
    if ((_e3 != 0.0)) {
        float _e11 = _group_0_binding_0_vs.option.y;
        local = (_e11 > 0.5);
    } else {
        local = false;
    }
    bool _e15 = local;
    return _e15;
}

float bulge(vec2 zy) {
    vec4 impact = _group_0_binding_0_vs.impact;
    float f = (impact.w * 60.0);
    vec2 span = (zy - impact.yz);
    float r = length((span * vec2(0.772, 1.02)));
    float edge = min(min((zy.y - 0.02), (2.05 - zy.y)), (3.72 - abs(zy.x)));
    float pin = (smoothstep(0.0, 0.4, (3.72 - abs(zy.x))) * smoothstep(0.0, 0.4, min((zy.y - 0.02), (2.05 - zy.y))));
    float belly = exp((((-1.34 * r) * r) - (0.37 * r)));
    float front = (min(f, 36.0) + max((f - 58.0), 0.0));
    float wake = max(0.0, ((front - 20.0) - (8.6 * r)));
    float ripple = (((sin((wake * 0.57)) * 0.102) * exp((-0.106 * wake))) * smoothstep(0.16, 0.59, r));
    float _e81 = _group_0_binding_0_vs.option.x;
    float displacement = (pin * ((_e81 * belly) + ripple));
    bool _e85 = closeNet();
    if (!(_e85)) {
        return displacement;
    }
    vec4 _e89 = _group_0_binding_0_vs.ball;
    float distance_ = length((zy - _e89.zy));
    float _e96 = _group_0_binding_0_vs.spin.z;
    float t_2 = (distance_ / _e96);
    float root = sqrt((1.0 - (0.83 * 0.83)));
    float shape = (sqrt((1.0 - (min(t_2, 0.83) * min(t_2, 0.83)))) - ((max(0.0, (t_2 - 0.83)) * 0.83) / root));
    float _e118 = _group_0_binding_0_vs.ball.x;
    float _e125 = _group_0_binding_0_vs.option.w;
    float head = (((abs(_e118) - 28.01) + (_e125 * shape)) + 0.01);
    float pocket = (displacement * exp((-0.51 * r)));
    float _e142 = _group_0_binding_0_vs.option.x;
    float margin = (0.026 + ((0.119 * smoothstep(0.0, 0.62, t_2)) * smoothstep(0.0, 0.65, _e142)));
    float blend = max(0.0, (margin - abs((head - pocket))));
    float grip = (max(head, pocket) + ((blend * blend) * (0.25 / margin)));
    return mix(pocket, grip, smoothstep(0.0, 0.196, edge));
}

vec3 knot(vec2 uv) {
    vec2 rest = vec2((((2.0 * uv.x) - 1.0) * 3.72), (0.02 + (uv.y * 2.03)));
    vec4 _e16 = _group_0_binding_0_vs.impact;
    vec2 d = (rest - _e16.yz);
    float rim = (smoothstep(0.0, 0.37, (3.72 - abs(rest.x))) * smoothstep(0.0, 0.37, min((rest.y - 0.02), (2.05 - rest.y))));
    float _e40 = _group_0_binding_0_vs.option.x;
    float grip_1 = ((rim * smoothstep(0.0, 1.52, _e40)) * exp((-1.96 * dot(d, d))));
    vec2 zy_2 = (rest + (grip_1 * ((0.39 * vec2(d.y, -(d.x))) - (0.205 * d))));
    float _e64 = _group_0_binding_0_vs.impact.x;
    float _e65 = bulge(zy_2);
    return vec3((_e64 * (28.01 + _e65)), zy_2.yx);
}

vec4 projectPoint(vec2 offset, float height) {
    bool local_1 = false;
    bool local_2 = false;
    bool local_3 = false;
    vec4 a = _group_0_binding_0_vs.angle;
    vec4 eye = _group_0_binding_0_vs.eye;
    vec4 lens = _group_0_binding_0_vs.projection;
    float dx = dot(offset, a.xy);
    float dz = dot(offset, vec2(-(a.y), a.x));
    float up = ((eye.w * height) - (eye.z * dz));
    float depth = ((lens.z - (eye.w * dz)) - (eye.z * height));
    float _e40 = _group_0_binding_0_vs.option.x;
    float _e45 = _group_0_binding_0_vs.light.w;
    float _e64 = _group_0_binding_0_vs.light.w;
    if (!((_e64 == -1.25))) {
        float _e73 = _group_0_binding_0_vs.light.w;
        local_1 = (_e73 < -2.5);
    } else {
        local_1 = true;
    }
    bool _e77 = local_1;
    if (!(_e77)) {
        float _e84 = _group_0_binding_0_vs.impact.x;
        if ((_e84 != 0.0)) {
            float _e92 = _group_0_binding_0_vs.option.y;
            local_3 = (_e92 > 0.5);
        } else {
            local_3 = false;
        }
        bool _e96 = local_3;
        local_2 = _e96;
    } else {
        local_2 = true;
    }
    bool _e98 = local_2;
    return vec4(((((dx * a.z) - (up * a.w)) * lens.x) + ((_e45 == -2.0) ? (_e40 * depth) : 0.0)), ((((up * a.z) + (dx * a.w)) * lens.y) + (depth * lens.w)), (depth - (_e98 ? 0.34 : 2.0)), depth);
}

Facet strand(uint instance_1, vec3 ends, vec2 corner) {
    bool vertical = (ends.z > 0.5);
    float row = (float(instance_1) / (vertical ? 31.0 : 11.0));
    float t_3 = ((corner.x > 0.5) ? ends.y : ends.x);
    vec2 uv_1 = (vertical ? vec2(row, t_3) : vec2(t_3, row));
    vec2 stride = (vertical ? vec2(0.0, 0.005) : vec2(0.002, 0.0));
    vec3 _e27 = knot(uv_1);
    vec3 _e32 = knot(max(vec2(0.0), (uv_1 - stride)));
    vec3 _e37 = knot(min(vec2(1.0), (uv_1 + stride)));
    vec4 _e41 = _group_0_binding_0_vs.eye;
    vec4 _e45 = projectPoint((_e27.xz - _e41.xy), _e27.y);
    vec4 _e49 = _group_0_binding_0_vs.eye;
    vec4 _e53 = projectPoint((_e32.xz - _e49.xy), _e32.y);
    vec4 _e57 = _group_0_binding_0_vs.eye;
    vec4 _e61 = projectPoint((_e37.xz - _e57.xy), _e37.y);
    vec4 _e64 = _group_0_binding_0_vs.frame;
    vec2 screen = (0.5 * _e64.yz);
    vec2 delta_1 = (((_e61.xy / vec2(_e61.w)) - (_e53.xy / vec2(_e53.w))) * screen);
    vec2 normal = (vec2(-(delta_1.y), delta_1.x) / vec2(max(1e-5, length(delta_1))));
    float _e91 = _group_0_binding_0_vs.projection.x;
    float ppm = ((screen.x * _e91) / _e45.w);
    float gauge = max(0.87, (0.0056 * ppm));
    float wide = (((corner.y * 2.0) - 1.0) * (gauge + 1.0));
    vec2 over = (normal * wide);
    vec4 point = vec4((_e45.xy + ((over * _e45.w) / screen)), _e45.zw);
    return Facet(point, _e27, vec2(wide, gauge), 17u, vec4(row, 0.0, 0.0, 0.0), 0.0);
}

float promenade(float x) {
    float along = _group_0_binding_0_vs.eye.x;
    return (((30.0 * ((smoothstep(-7.1, 1.9, along) * 0.5) + (smoothstep(10.1, 19.1, along) * 0.5))) - 15.0) - x);
}

float rise(float x_1, float z) {
    float _e2 = promenade(x_1);
    return ((0.79 * smoothstep(23.0, 65.0, _e2)) * clamp(((z + 23.15) / 4.25), 0.0, 1.0));
}

vec3 ballAxes() {
    float r_1 = _group_0_binding_0_vs.spin.z;
    float _e7 = _group_0_binding_0_vs.option.w;
    bool _e8 = closeNet();
    return vec3((_e8 ? _e7 : r_1), r_1, r_1);
}

vec3 replayNet(vec2 zy_1) {
    vec4 _e3 = _group_0_binding_0_vs.impact;
    vec2 span_1 = (zy_1 - _e3.yz);
    float r_2 = length((span_1 * vec2(0.772, 1.02)));
    float edge_1 = min(min((zy_1.y - 0.02), (2.05 - zy_1.y)), (3.72 - abs(zy_1.x)));
    float pin_1 = smoothstep(0.0, 0.31, edge_1);
    float _e29 = _group_0_binding_0_vs.impact.w;
    float wake_1 = max(0.0, ((_e29 * 60.0) - (5.8 * r_2)));
    float _e40 = _group_0_binding_0_vs.option.w;
    float wave = ((((0.104 * _e40) * sin((wake_1 * 0.61))) * exp(((-0.156 * wake_1) - (0.42 * r_2)))) * smoothstep(0.12, 0.49, r_2));
    float _e61 = _group_0_binding_0_vs.option.x;
    float fabric = (pin_1 * ((_e61 * exp(((-1.31 * r_2) * r_2))) + wave));
    float tug = clamp((0.245 * fabric), -0.02, 0.057);
    vec2 shift_1 = vec2(((-1.17 * span_1.x) * tug), -(tug));
    vec4 _e83 = _group_0_binding_0_vs.ball;
    vec2 d_1 = ((zy_1 + shift_1) - _e83.zy);
    float radius = _group_0_binding_0_vs.spin.z;
    float _e93 = _group_0_binding_0_vs.ball.x;
    float cover = ((((abs(_e93) - 28.01) + radius) + 0.009) - (sqrt((dot(d_1, d_1) + (radius * radius))) - radius));
    float depth_1 = mix(fabric, max(fabric, cover), smoothstep(0.0, 0.13, edge_1));
    float _e114 = _group_0_binding_0_vs.impact.x;
    return vec3((_e114 * depth_1), shift_1.yx);
}

float trafficX(float t) {
    return (114.0 - (228.0 * fract(((t + 14.0) / 34.0))));
}

float breeze(vec2 q, float t_1) {
    float front_1 = ((2.18 * t_1) - dot(q, vec2(0.29, 0.13)));
    float pressure = ((0.5 + (0.31 * sin(front_1))) + (0.19 * sin(((1.73 * front_1) + (0.6 * t_1)))));
    return ((1.16 * smoothstep(0.18, 0.9, pressure)) - 0.24);
}

float fireflySpace(vec3 ray, vec3 delta, float clearance) {
    float perp = length(cross(ray, delta));
    return smoothstep((clearance * 0.6), (clearance * 1.4), perp);
}

Facet projectWorld(uint instance_2, vec3 vertex_1, vec3 attr_1, vec4 tint_1) {
    vec3 p = vec3(0.0);
    bool local_4 = false;
    bool local_5 = false;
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
    vec4 material = vec4(0.0);
    float shift = 0.0;
    float glow = 0.0;
    uint j = 0u;
    vec2 offset_1 = vec2(0.0);
    bool local_19 = false;
    bool local_20 = false;
    bool local_21 = false;
    float height_1 = 0.0;
    bool local_22 = false;
    bool local_23 = false;
    bool local_24 = false;
    vec4 eye_1 = _group_0_binding_0_vs.eye;
    vec4 lens_1 = _group_0_binding_0_vs.projection;
    float t_4 = _group_0_binding_0_vs.frame.x;
    p = vertex_1;
    uint kind = uint(roundEven(attr_1.z));
    float _e22 = _group_0_binding_0_vs.light.w;
    bool walking = (_e22 < -2.5);
    if (walking) {
        local_4 = (kind == 1u);
    } else {
        local_4 = false;
    }
    bool _e30 = local_4;
    if (_e30) {
        local_5 = (instance_2 > 0u);
    } else {
        local_5 = false;
    }
    bool _e36 = local_5;
    if (_e36) {
        p.x = (10.0 - (2.5 * ((float(((instance_2 - 1u) % 64u)) + 1.0) - attr_1.x)));
        p.z = ((instance_2 > 64u) ? mix(-18.9, 89.0, attr_1.y) : mix(-23.15, -18.9, attr_1.y));
        float _e65 = p.x;
        float _e67 = p.z;
        float _e68 = rise(_e65, _e67);
        p.y = _e68;
    } else {
        if (walking) {
            local_6 = (kind == 1u);
        } else {
            local_6 = false;
        }
        bool _e74 = local_6;
        if (_e74) {
            p.x = mix(10.0, 160.0, attr_1.x);
        }
    }
    if (walking) {
        local_7 = (kind >= 20u);
    } else {
        local_7 = false;
    }
    bool _e85 = local_7;
    if (_e85) {
        local_8 = (instance_2 >= 4u);
    } else {
        local_8 = false;
    }
    bool _e91 = local_8;
    if (_e91) {
        if (!((kind == 23u))) {
            local_9 = (kind == 24u);
        } else {
            local_9 = true;
        }
        bool _e100 = local_9;
        if (!(_e100)) {
            local_10 = (kind == 25u);
        } else {
            local_10 = true;
        }
        bool _e107 = local_10;
        if (!(_e107)) {
            local_11 = (kind == 33u);
        } else {
            local_11 = true;
        }
        bool plant = local_11;
        if (!(!(plant))) {
            float _e120 = p.z;
            local_12 = (_e120 < -34.0);
        } else {
            local_12 = true;
        }
        bool _e124 = local_12;
        if (!(_e124)) {
            float _e129 = p.z;
            local_13 = (_e129 > -11.0);
        } else {
            local_13 = true;
        }
        bool _e133 = local_13;
        if (_e133) {
            vec3 _e139 = p;
            return Facet(vec4(0.0, 0.0, 2.0, 1.0), _e139, attr_1.xy, kind, tint_1, 0.0);
        }
    }
    if ((kind == 16u)) {
        vec4 _e147 = _group_0_binding_0_vs.ball;
        vec3 _e149 = ballAxes();
        p = (_e147.xyz + (vertex_1 * _e149));
    }
    vec4 impact_1 = _group_0_binding_0_vs.impact;
    if ((kind == 12u)) {
        local_14 = (tint_1.w < 0.5);
    } else {
        local_14 = false;
    }
    bool _e163 = local_14;
    if (_e163) {
        float _e167 = p.x;
        local_15 = ((_e167 * impact_1.x) > 0.0);
    } else {
        local_15 = false;
    }
    bool _e173 = local_15;
    if (_e173) {
        float _e177 = _group_0_binding_0_vs.light.w;
        if ((_e177 == -1.25)) {
            vec3 _e180 = p;
            vec3 _e181 = p;
            vec3 _e183 = replayNet(_e181.zy);
            p = (_e180 + _e183);
        } else {
            float _e186 = p.x;
            vec3 _e188 = p;
            float _e190 = bulge(_e188.zy);
            p.x = (_e186 + (impact_1.x * _e190));
        }
    }
    if ((kind == 20u)) {
        local_16 = (tint_1.w >= 100.0);
    } else {
        local_16 = false;
    }
    bool _e201 = local_16;
    if (_e201) {
        float phase = (1.77 * tint_1.w);
        float _e208 = _group_0_binding_0_vs.option.z;
        float f_1 = max(0.0, (_e208 - (0.085 * fract(phase))));
        float cheer = ((abs(impact_1.x) * smoothstep(0.0, 0.34, f_1)) * (1.0 - smoothstep(1.1, 1.63, f_1)));
        float cycle = fract(((t_4 * (0.125 + (0.062 * fract(phase)))) + (0.31 * phase)));
        float watch = (smoothstep(0.07, 0.16, cycle) * (1.0 - smoothstep(0.43, 0.59, cycle)));
        float wave_1 = (smoothstep(0.19, 0.23, cycle) * (1.0 - smoothstep(0.35, 0.43, cycle)));
        float beat = sin((phase + (t_4 * 10.0)));
        float reach = (attr_1.y * max(wave_1, cheer));
        float sway = sin((phase + (t_4 * (1.17 + (0.6 * fract(phase))))));
        float lean = (watch * ((fract((0.75 * phase)) > 0.5) ? 1.0 : -1.0));
        float _e280 = p.z;
        float front_2 = ((_e280 > 17.0) ? -1.0 : 1.0);
        float _e287 = p.x;
        p.x = (_e287 + ((attr_1.x * ((0.043 * sway) + (0.111 * lean))) + ((0.121 * reach) * beat)));
        float _e301 = p.y;
        p.y = (_e301 + ((attr_1.x * (((0.025 * sin((phase + (t_4 * 2.76)))) - (0.036 * watch)) + (0.104 * cheer))) + (reach * (0.086 - ((0.041 * beat) * beat)))));
        float _e325 = p.z;
        p.z = (_e325 + (front_2 * ((attr_1.x * ((0.061 * cos((phase + (1.52 * t_4)))) + (0.12 * watch))) - (0.068 * reach))));
    }
    if ((kind == 34u)) {
        float _e345 = p.x;
        float _e346 = trafficX(t_4);
        p.x = (_e345 + (_e346 - 64.0));
    }
    if ((kind == 35u)) {
        float phase_1 = (6.28 * attr_1.y);
        float stroke = sin(((t_4 * (24.0 + attr_1.y)) + phase_1));
        float glide = smoothstep(-0.5, 0.16, sin(((t_4 * 2.34) + phase_1)));
        float _e369 = p.x;
        p.x = (_e369 + (48.0 + (190.0 * (fract(((t_4 + 9.0) / 23.0)) - 0.5))));
        float _e383 = p.y;
        p.y = (_e383 + ((0.46 * sin(((t_4 * 1.53) + phase_1))) + (attr_1.x * mix(0.026, (0.27 * stroke), glide))));
        float _e399 = p.z;
        p.z = (_e399 + (2.3 * sin(((0.64 * t_4) + (0.3 * phase_1)))));
    }
    if (!((kind == 24u))) {
        local_17 = (kind == 25u);
    } else {
        local_17 = true;
    }
    bool _e417 = local_17;
    if (!(_e417)) {
        local_18 = (kind == 33u);
    } else {
        local_18 = true;
    }
    bool _e424 = local_18;
    if (_e424) {
        float _e426 = p.x;
        float _e428 = p.y;
        vec3 _e432 = p;
        float _e434 = breeze(_e432.xz, t_4);
        float _e440 = p.z;
        p.x = (_e426 + (smoothstep(0.09, 3.0, _e428) * ((0.077 * _e434) + (0.018 * cos(((2.25 * t_4) + (_e440 * 0.86)))))));
        if ((kind == 33u)) {
            float _e455 = p.z;
            float _e460 = p.x;
            float _e468 = p.x;
            float gust = ((0.023 * sin((((3.18 * t_4) + (1.7 * _e455)) + _e460))) + (0.009 * sin(((5.15 * t_4) + (3.7 * _e468)))));
            float _e477 = p.y;
            p.y = (_e477 + (gust * attr_1.y));
            float _e482 = p.z;
            p.z = (_e482 + ((0.46 * gust) * (attr_1.x - 0.5)));
        }
    }
    material = tint_1;
    if ((kind == 32u)) {
        float _e496 = p.x;
        float _e498 = p.y;
        float _e502 = p.x;
        float _e509 = p.z;
        p.x = (_e496 + ((_e498 * 0.135) * sin((((_e502 * 4.72) + (t_4 * 1.97)) + (_e509 * 2.09)))));
    }
    if ((kind == 15u)) {
        float n = (float(instance_2) + 1.0);
        vec4 seed = fract((n * vec4(0.618034, 0.373397, 0.84931, 0.71963)));
        float phase_2 = (n * 17.17);
        float wing = ((t_4 * (0.68 + (0.55 * seed.w))) + phase_2);
        float bank = (((instance_2 % 3u) == 1u) ? (9.0 + (seed.y * 9.0)) : (-17.7 + (seed.y * 6.7)));
        p.x = ((57.0 * seed.x) - 28.5);
        p.z = (((instance_2 % 6u) == 5u) ? ((seed.y * 18.0) - 9.0) : bank);
        p.y = (0.38 + ((seed.z * seed.z) * 1.73));
        vec3 _e577 = p;
        p = (_e577 + vec3(((0.67 * sin((wing * 0.53))) + (0.17 * sin((wing * 1.9)))), ((0.213 * sin(wing)) + (0.065 * cos((2.8 * wing)))), (0.45 * cos((wing * 0.87)))));
        if (walking) {
            float _e613 = p.x;
            p.x = ((eye_1.x + 5.0) - (30.0 * fract((((eye_1.x + 5.0) - _e613) / 30.0))));
            if (((instance_2 % 3u) == 1u)) {
                p.z = (((seed.y > 0.5) ? -16.72 : -20.83) + (0.57 * sin((phase_2 + (wing * 0.54)))));
                float _e640 = p.y;
                p.y = (_e640 * 0.68);
            }
            float _e644 = p.y;
            float _e646 = p.x;
            float _e648 = p.z;
            float _e649 = rise(_e646, _e648);
            p.y = (_e644 + _e649);
        }
        float cycle_1 = ((phase_2 + (t_4 * (1.57 + (1.38 * seed.z)))) + (0.62 * sin(((0.91 * t_4) + phase_2))));
        float flash = (smoothstep(-0.41, 0.95, sin(cycle_1)) * (0.72 + (0.28 * sin(((cycle_1 * 1.7) + phase_2)))));
        float _e681 = _group_0_binding_0_vs.frame.w;
        glow = (flash * smoothstep(0.15, 0.93, _e681));
        float _e691 = _group_0_binding_0_vs.angle.y;
        float _e696 = _group_0_binding_0_vs.angle.x;
        vec2 view = (eye_1.xy + ((vec2(-(_e691), _e696) * eye_1.w) * lens_1.z));
        vec3 _e703 = p;
        vec3 ray_1 = normalize((_e703 - vec3(view.x, (eye_1.z * lens_1.z), view.y)));
        float _e712 = glow;
        vec3 _e713 = p;
        vec4 _e716 = _group_0_binding_0_vs.ball;
        float _e720 = fireflySpace(ray_1, (_e713 - _e716.xyz), 0.92);
        glow = (_e712 * _e720);
        float _e725 = _group_0_binding_0_vs.light.w;
        if ((_e725 >= 0.0)) {
            float _e728 = glow;
            vec3 _e729 = p;
            float _e733 = _group_0_binding_0_vs.option.x;
            float _e737 = _group_0_binding_0_vs.option.y;
            float _e742 = fireflySpace(ray_1, (_e729 - vec3(_e733, 1.11, _e737)), 1.31);
            glow = (_e728 * _e742);
        }
        for (; (j <= 2u); j += 2u) {
            {
                uint _e751 = j;
                vec4 focus = _group_0_binding_0_vs.marks[min(_e751, 3u)];
                if ((focus.w > 0.0)) {
                    float _e758 = glow;
                    vec3 _e759 = p;
                    float _e766 = fireflySpace(ray_1, (_e759 - vec3(focus.x, 0.89, focus.y)), 1.24);
                    glow = (_e758 * _e766);
                }
            }
        }
        if (walking) {
            float _e771 = glow;
            float _e774 = p.x;
            glow = (_e771 * (1.0 - smoothstep(15.0, 24.0, (eye_1.x - _e774))));
        }
        float _e782 = glow;
        material = vec4(_e782, seed.y, seed.w, 0.0);
        float _e787 = glow;
        if ((_e787 < 0.018)) {
            vec3 _e795 = p;
            vec4 _e797 = material;
            return Facet(vec4(0.0, 0.0, 2.0, 1.0), _e795, attr_1.xy, kind, _e797, 0.0);
        }
    }
    if ((kind == 13u)) {
        float _e805 = _group_0_binding_0_vs.light.w;
        if ((_e805 < -2.5)) {
            float _e816 = p.x;
            p.x = ((eye_1.x + 7.0) - (30.0 * fract((((eye_1.x + 7.0) - _e816) / 30.0))));
        }
        float key = tint_1.w;
        bool leaf = ((uint(key) % 9u) == 0u);
        float gust_1 = ((t_4 * (0.634 + (0.51 * fract((key * 1.35))))) + (key * 13.72));
        float _e842 = p.x;
        p.x = (_e842 + ((1.41 * sin((gust_1 * 0.51))) + (0.561 * sin((gust_1 * 1.37)))));
        float _e856 = p.z;
        p.z = (_e856 + (0.621 * cos((gust_1 * 0.613))));
        float _e864 = p.y;
        p.y = (_e864 + (0.431 * sin((gust_1 + 1.37))));
        float size = (leaf ? (0.108 + (0.035 * fract((key * 0.91)))) : (0.041 + (0.024 * fract((key * 0.264)))));
        float theta = (key + (0.83 * cos((2.0 * gust_1))));
        vec2 uv_2 = ((((attr_1.xy * 2.0) - vec2(1.0)) * size) * (0.74 + (0.26 * sin((gust_1 * 1.93)))));
        float _e908 = p.x;
        p.x = (_e908 + dot(uv_2, vec2(cos(theta), sin(theta))));
        float _e915 = p.y;
        p.y = (_e915 + dot(uv_2, vec2(-(sin(theta)), cos(theta))));
    }
    vec3 _e922 = p;
    offset_1 = (_e922.xz - eye_1.xy);
    if (walking) {
        local_19 = (kind >= 20u);
    } else {
        local_19 = false;
    }
    bool _e932 = local_19;
    if (_e932) {
        if (!((kind == 31u))) {
            local_20 = (kind == 29u);
        } else {
            local_20 = true;
        }
        bool _e941 = local_20;
        if (_e941) {
            if ((kind == 31u)) {
                local_21 = (instance_2 > 0u);
            } else {
                local_21 = false;
            }
            bool _e949 = local_21;
            if (_e949) {
                vec3 _e955 = p;
                vec4 _e957 = material;
                return Facet(vec4(0.0, 0.0, 2.0, 1.0), _e955, attr_1.xy, kind, _e957, 0.0);
            }
            vec3 _e960 = p;
            offset_1 = _e960.xz;
            if ((instance_2 > 0u)) {
                float _e965 = p.z;
                float _e969 = p.x;
                offset_1 = vec2((_e965 * 1.72), -(_e969));
                float _e974 = p.y;
                p.y = ((_e974 * 0.77) - 1.3);
            }
        } else {
            if ((instance_2 >= 4u)) {
                vec3 _e981 = p;
                vec2 q_1 = (_e981.xz - vec2(23.2, -21.0));
                float root_1 = (5.0 - (30.0 * float((instance_2 - 4u))));
                vec2 garden = vec2(((root_1 + (0.81 * q_1.x)) + (0.25 * q_1.y)), ((-13.8 - (0.25 * q_1.x)) - (0.81 * q_1.y)));
                offset_1 = (garden - eye_1.xy);
                float _e1016 = p.y;
                float _e1021 = rise(garden.x, garden.y);
                p.y = ((_e1016 * 0.81) + _e1021);
                float _e1024 = p.x;
                shift = (_e1024 - garden.x);
            } else {
                shift = (float(instance_2) * 30.0);
                float _e1031 = offset_1.x;
                float _e1032 = shift;
                offset_1.x = (_e1031 - _e1032);
                float _e1035 = p.z;
                if ((_e1035 > -22.96)) {
                    float _e1039 = p.y;
                    float _e1041 = p.x;
                    float _e1042 = shift;
                    float _e1045 = p.z;
                    float _e1046 = rise((_e1041 - _e1042), _e1045);
                    p.y = (_e1039 + _e1046);
                }
            }
        }
    }
    float _e1049 = p.y;
    height_1 = _e1049;
    if (!((kind == 23u))) {
        local_22 = (kind == 24u);
    } else {
        local_22 = true;
    }
    bool _e1059 = local_22;
    if (!(_e1059)) {
        local_23 = (kind == 33u);
    } else {
        local_23 = true;
    }
    bool _e1066 = local_23;
    if (_e1066) {
        float _e1070 = p.z;
        local_24 = (_e1070 > 0.0);
    } else {
        local_24 = false;
    }
    bool _e1074 = local_24;
    if (_e1074) {
        float _e1078 = _group_0_binding_0_vs.frame.y;
        float _e1082 = _group_0_binding_0_vs.frame.z;
        float narrow = (1.0 - smoothstep(1.22, 1.59, (_e1078 / _e1082)));
        float slope = (((0.562 - lens_1.w) + (0.83 * narrow)) / lens_1.y);
        float fork = (5.1 - eye_1.y);
        float clearance_1 = (((lens_1.z * slope) + (fork * (eye_1.z - (eye_1.w * slope)))) / (eye_1.w + (eye_1.z * slope)));
        float lift = (clearance_1 - 4.84);
        float _e1115 = height_1;
        height_1 = (_e1115 + (0.5 * (lift + sqrt(((lift * lift) + 0.04)))));
        float _e1127 = _group_0_binding_0_vs.impact.x;
        if ((_e1127 != 0.0)) {
            float _e1130 = height_1;
            float _e1134 = _group_0_binding_0_vs.option.z;
            height_1 = (_e1130 + (3.2 * smoothstep(0.0, 0.27, _e1134)));
        }
    }
    vec2 _e1141 = offset_1;
    float _e1142 = height_1;
    vec4 _e1143 = projectPoint(_e1141, _e1142);
    if ((kind == 15u)) {
        float _e1147 = material.z;
        float metres = (0.22 + (0.11 * _e1147));
        float radius_1 = min((lens_1.y * metres), (max(0.0, _e1143.w) * 0.105));
        float _e1169 = _group_0_binding_0_vs.frame.z;
        float _e1173 = _group_0_binding_0_vs.frame.y;
        vec2 offsetXY = (((attr_1.xy * 2.0) - vec2(1.0)) * vec2((_e1169 / _e1173), 1.0));
        float _e1179 = material.x;
        material.x = (_e1179 * smoothstep(2.2, 5.5, _e1143.w));
        vec3 _e1190 = p;
        vec4 _e1192 = material;
        return Facet(vec4((_e1143.xy + (offsetXY * radius_1)), _e1143.zw), _e1190, attr_1.xy, kind, _e1192, 0.0);
    }
    vec3 _e1195 = p;
    vec4 _e1197 = material;
    float _e1198 = shift;
    return Facet(_e1143, _e1195, attr_1.xy, kind, _e1197, _e1198);
}

void main() {
    uint instance = (uint(gl_InstanceID) + naga_vs_first_instance);
    vec3 vertex = _p2vs_location0;
    vec3 attr = _p2vs_location1;
    vec4 tint = _p2vs_location2;
    if ((attr.z == 17.0)) {
        Facet _e8 = strand(instance, vertex, attr.xy);
        gl_Position = _e8.position;
        _vs2fs_location0 = _e8.pos;
        _vs2fs_location1 = _e8.uv;
        _vs2fs_location2 = _e8.kind;
        _vs2fs_location3 = _e8.tint;
        _vs2fs_location4 = _e8.streetShift;
        gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
        return;
    }
    Facet _e9 = projectWorld(instance, vertex, attr, tint);
    gl_Position = _e9.position;
    _vs2fs_location0 = _e9.pos;
    _vs2fs_location1 = _e9.uv;
    _vs2fs_location2 = _e9.kind;
    _vs2fs_location3 = _e9.tint;
    _vs2fs_location4 = _e9.streetShift;
    gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
    return;
}

