// ⚠️ AUTO-GENERATED from src/ui/*.tsx — do not edit by hand.
// Regenerate with:  npm run build:ui

// node_modules/preact/dist/preact.module.js
var n;
var l;
var u;
var t;
var i;
var r;
var o;
var e;
var f;
var c;
var a;
var s;
var h;
var p;
var v;
var y;
var d = {};
var w = [];
var _ = /acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i;
var g = Array.isArray;
function m(n2, l3) {
  for (var u4 in l3) n2[u4] = l3[u4];
  return n2;
}
function b(n2) {
  n2 && n2.parentNode && n2.parentNode.removeChild(n2);
}
function k(l3, u4, t3) {
  var i4, r3, o3, e3 = {};
  for (o3 in u4) "key" == o3 ? i4 = u4[o3] : "ref" == o3 ? r3 = u4[o3] : e3[o3] = u4[o3];
  if (arguments.length > 2 && (e3.children = arguments.length > 3 ? n.call(arguments, 2) : t3), "function" == typeof l3 && null != l3.defaultProps) for (o3 in l3.defaultProps) void 0 === e3[o3] && (e3[o3] = l3.defaultProps[o3]);
  return x(l3, e3, i4, r3, null);
}
function x(n2, t3, i4, r3, o3) {
  var e3 = { type: n2, props: t3, key: i4, ref: r3, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: null == o3 ? ++u : o3, __i: -1, __u: 0 };
  return null == o3 && null != l.vnode && l.vnode(e3), e3;
}
function S(n2) {
  return n2.children;
}
function C(n2, l3) {
  this.props = n2, this.context = l3;
}
function $(n2, l3) {
  if (null == l3) return n2.__ ? $(n2.__, n2.__i + 1) : null;
  for (var u4; l3 < n2.__k.length; l3++) if (null != (u4 = n2.__k[l3]) && null != u4.__e) return u4.__e;
  return "function" == typeof n2.type ? $(n2) : null;
}
function I(n2) {
  if (n2.__P && n2.__d) {
    var u4 = n2.__v, t3 = u4.__e, i4 = [], r3 = [], o3 = m({}, u4);
    o3.__v = u4.__v + 1, l.vnode && l.vnode(o3), q(n2.__P, o3, u4, n2.__n, n2.__P.namespaceURI, 32 & u4.__u ? [t3] : null, i4, null == t3 ? $(u4) : t3, !!(32 & u4.__u), r3), o3.__v = u4.__v, o3.__.__k[o3.__i] = o3, D(i4, o3, r3), u4.__e = u4.__ = null, o3.__e != t3 && P(o3);
  }
}
function P(n2) {
  if (null != (n2 = n2.__) && null != n2.__c) return n2.__e = n2.__c.base = null, n2.__k.some(function(l3) {
    if (null != l3 && null != l3.__e) return n2.__e = n2.__c.base = l3.__e;
  }), P(n2);
}
function A(n2) {
  (!n2.__d && (n2.__d = true) && i.push(n2) && !H.__r++ || r != l.debounceRendering) && ((r = l.debounceRendering) || o)(H);
}
function H() {
  try {
    for (var n2, l3 = 1; i.length; ) i.length > l3 && i.sort(e), n2 = i.shift(), l3 = i.length, I(n2);
  } finally {
    i.length = H.__r = 0;
  }
}
function L(n2, l3, u4, t3, i4, r3, o3, e3, f4, c3, a3) {
  var s3, h3, p3, v3, y3, _3, g2, m3 = t3 && t3.__k || w, b2 = l3.length;
  for (f4 = T(u4, l3, m3, f4, b2), s3 = 0; s3 < b2; s3++) null != (p3 = u4.__k[s3]) && (h3 = -1 != p3.__i && m3[p3.__i] || d, p3.__i = s3, _3 = q(n2, p3, h3, i4, r3, o3, e3, f4, c3, a3), v3 = p3.__e, p3.ref && h3.ref != p3.ref && (h3.ref && J(h3.ref, null, p3), a3.push(p3.ref, p3.__c || v3, p3)), null == y3 && null != v3 && (y3 = v3), (g2 = !!(4 & p3.__u)) || h3.__k === p3.__k ? (f4 = j(p3, f4, n2, g2), g2 && h3.__e && (h3.__e = null)) : "function" == typeof p3.type && void 0 !== _3 ? f4 = _3 : v3 && (f4 = v3.nextSibling), p3.__u &= -7);
  return u4.__e = y3, f4;
}
function T(n2, l3, u4, t3, i4) {
  var r3, o3, e3, f4, c3, a3 = u4.length, s3 = a3, h3 = 0;
  for (n2.__k = new Array(i4), r3 = 0; r3 < i4; r3++) null != (o3 = l3[r3]) && "boolean" != typeof o3 && "function" != typeof o3 ? ("string" == typeof o3 || "number" == typeof o3 || "bigint" == typeof o3 || o3.constructor == String ? o3 = n2.__k[r3] = x(null, o3, null, null, null) : g(o3) ? o3 = n2.__k[r3] = x(S, { children: o3 }, null, null, null) : void 0 === o3.constructor && o3.__b > 0 ? o3 = n2.__k[r3] = x(o3.type, o3.props, o3.key, o3.ref ? o3.ref : null, o3.__v) : n2.__k[r3] = o3, f4 = r3 + h3, o3.__ = n2, o3.__b = n2.__b + 1, e3 = null, -1 != (c3 = o3.__i = O(o3, u4, f4, s3)) && (s3--, (e3 = u4[c3]) && (e3.__u |= 2)), null == e3 || null == e3.__v ? (-1 == c3 && (i4 > a3 ? h3-- : i4 < a3 && h3++), "function" != typeof o3.type && (o3.__u |= 4)) : c3 != f4 && (c3 == f4 - 1 ? h3-- : c3 == f4 + 1 ? h3++ : (c3 > f4 ? h3-- : h3++, o3.__u |= 4))) : n2.__k[r3] = null;
  if (s3) for (r3 = 0; r3 < a3; r3++) null != (e3 = u4[r3]) && 0 == (2 & e3.__u) && (e3.__e == t3 && (t3 = $(e3)), K(e3, e3));
  return t3;
}
function j(n2, l3, u4, t3) {
  var i4, r3;
  if ("function" == typeof n2.type) {
    for (i4 = n2.__k, r3 = 0; i4 && r3 < i4.length; r3++) i4[r3] && (i4[r3].__ = n2, l3 = j(i4[r3], l3, u4, t3));
    return l3;
  }
  n2.__e != l3 && (t3 && (l3 && n2.type && !l3.parentNode && (l3 = $(n2)), u4.insertBefore(n2.__e, l3 || null)), l3 = n2.__e);
  do {
    l3 = l3 && l3.nextSibling;
  } while (null != l3 && 8 == l3.nodeType);
  return l3;
}
function O(n2, l3, u4, t3) {
  var i4, r3, o3, e3 = n2.key, f4 = n2.type, c3 = l3[u4], a3 = null != c3 && 0 == (2 & c3.__u);
  if (null === c3 && null == e3 || a3 && e3 == c3.key && f4 == c3.type) return u4;
  if (t3 > (a3 ? 1 : 0)) {
    for (i4 = u4 - 1, r3 = u4 + 1; i4 >= 0 || r3 < l3.length; ) if (null != (c3 = l3[o3 = i4 >= 0 ? i4-- : r3++]) && 0 == (2 & c3.__u) && e3 == c3.key && f4 == c3.type) return o3;
  }
  return -1;
}
function z(n2, l3, u4) {
  "-" == l3[0] ? n2.setProperty(l3, null == u4 ? "" : u4) : n2[l3] = null == u4 ? "" : "number" != typeof u4 || _.test(l3) ? u4 : u4 + "px";
}
function N(n2, l3, u4, t3, i4) {
  var r3, o3;
  n: if ("style" == l3) if ("string" == typeof u4) n2.style.cssText = u4;
  else {
    if ("string" == typeof t3 && (n2.style.cssText = t3 = ""), t3) for (l3 in t3) u4 && l3 in u4 || z(n2.style, l3, "");
    if (u4) for (l3 in u4) t3 && u4[l3] == t3[l3] || z(n2.style, l3, u4[l3]);
  }
  else if ("o" == l3[0] && "n" == l3[1]) r3 = l3 != (l3 = l3.replace(s, "$1")), o3 = l3.toLowerCase(), l3 = o3 in n2 || "onFocusOut" == l3 || "onFocusIn" == l3 ? o3.slice(2) : l3.slice(2), n2.l || (n2.l = {}), n2.l[l3 + r3] = u4, u4 ? t3 ? u4[a] = t3[a] : (u4[a] = h, n2.addEventListener(l3, r3 ? v : p, r3)) : n2.removeEventListener(l3, r3 ? v : p, r3);
  else {
    if ("http://www.w3.org/2000/svg" == i4) l3 = l3.replace(/xlink(H|:h)/, "h").replace(/sName$/, "s");
    else if ("width" != l3 && "height" != l3 && "href" != l3 && "list" != l3 && "form" != l3 && "tabIndex" != l3 && "download" != l3 && "rowSpan" != l3 && "colSpan" != l3 && "role" != l3 && "popover" != l3 && l3 in n2) try {
      n2[l3] = null == u4 ? "" : u4;
      break n;
    } catch (n3) {
    }
    "function" == typeof u4 || (null == u4 || false === u4 && "-" != l3[4] ? n2.removeAttribute(l3) : n2.setAttribute(l3, "popover" == l3 && 1 == u4 ? "" : u4));
  }
}
function V(n2) {
  return function(u4) {
    if (this.l) {
      var t3 = this.l[u4.type + n2];
      if (null == u4[c]) u4[c] = h++;
      else if (u4[c] < t3[a]) return;
      return t3(l.event ? l.event(u4) : u4);
    }
  };
}
function q(n2, u4, t3, i4, r3, o3, e3, f4, c3, a3) {
  var s3, h3, p3, v3, y3, d3, _3, k3, x2, M, $2, I2, P3, A3, H2, T3 = u4.type;
  if (void 0 !== u4.constructor) return null;
  128 & t3.__u && (c3 = !!(32 & t3.__u), o3 = [f4 = u4.__e = t3.__e]), (s3 = l.__b) && s3(u4);
  n: if ("function" == typeof T3) try {
    if (k3 = u4.props, x2 = T3.prototype && T3.prototype.render, M = (s3 = T3.contextType) && i4[s3.__c], $2 = s3 ? M ? M.props.value : s3.__ : i4, t3.__c ? _3 = (h3 = u4.__c = t3.__c).__ = h3.__E : (x2 ? u4.__c = h3 = new T3(k3, $2) : (u4.__c = h3 = new C(k3, $2), h3.constructor = T3, h3.render = Q), M && M.sub(h3), h3.state || (h3.state = {}), h3.__n = i4, p3 = h3.__d = true, h3.__h = [], h3._sb = []), x2 && null == h3.__s && (h3.__s = h3.state), x2 && null != T3.getDerivedStateFromProps && (h3.__s == h3.state && (h3.__s = m({}, h3.__s)), m(h3.__s, T3.getDerivedStateFromProps(k3, h3.__s))), v3 = h3.props, y3 = h3.state, h3.__v = u4, p3) x2 && null == T3.getDerivedStateFromProps && null != h3.componentWillMount && h3.componentWillMount(), x2 && null != h3.componentDidMount && h3.__h.push(h3.componentDidMount);
    else {
      if (x2 && null == T3.getDerivedStateFromProps && k3 !== v3 && null != h3.componentWillReceiveProps && h3.componentWillReceiveProps(k3, $2), u4.__v == t3.__v || !h3.__e && null != h3.shouldComponentUpdate && false === h3.shouldComponentUpdate(k3, h3.__s, $2)) {
        u4.__v != t3.__v && (h3.props = k3, h3.state = h3.__s, h3.__d = false), u4.__e = t3.__e, u4.__k = t3.__k, u4.__k.some(function(n3) {
          n3 && (n3.__ = u4);
        }), w.push.apply(h3.__h, h3._sb), h3._sb = [], h3.__h.length && e3.push(h3);
        break n;
      }
      null != h3.componentWillUpdate && h3.componentWillUpdate(k3, h3.__s, $2), x2 && null != h3.componentDidUpdate && h3.__h.push(function() {
        h3.componentDidUpdate(v3, y3, d3);
      });
    }
    if (h3.context = $2, h3.props = k3, h3.__P = n2, h3.__e = false, I2 = l.__r, P3 = 0, x2) h3.state = h3.__s, h3.__d = false, I2 && I2(u4), s3 = h3.render(h3.props, h3.state, h3.context), w.push.apply(h3.__h, h3._sb), h3._sb = [];
    else do {
      h3.__d = false, I2 && I2(u4), s3 = h3.render(h3.props, h3.state, h3.context), h3.state = h3.__s;
    } while (h3.__d && ++P3 < 25);
    h3.state = h3.__s, null != h3.getChildContext && (i4 = m(m({}, i4), h3.getChildContext())), x2 && !p3 && null != h3.getSnapshotBeforeUpdate && (d3 = h3.getSnapshotBeforeUpdate(v3, y3)), A3 = null != s3 && s3.type === S && null == s3.key ? E(s3.props.children) : s3, f4 = L(n2, g(A3) ? A3 : [A3], u4, t3, i4, r3, o3, e3, f4, c3, a3), h3.base = u4.__e, u4.__u &= -161, h3.__h.length && e3.push(h3), _3 && (h3.__E = h3.__ = null);
  } catch (n3) {
    if (u4.__v = null, c3 || null != o3) if (n3.then) {
      for (u4.__u |= c3 ? 160 : 128; f4 && 8 == f4.nodeType && f4.nextSibling; ) f4 = f4.nextSibling;
      o3[o3.indexOf(f4)] = null, u4.__e = f4;
    } else {
      for (H2 = o3.length; H2--; ) b(o3[H2]);
      B(u4);
    }
    else u4.__e = t3.__e, u4.__k = t3.__k, n3.then || B(u4);
    l.__e(n3, u4, t3);
  }
  else null == o3 && u4.__v == t3.__v ? (u4.__k = t3.__k, u4.__e = t3.__e) : f4 = u4.__e = G(t3.__e, u4, t3, i4, r3, o3, e3, c3, a3);
  return (s3 = l.diffed) && s3(u4), 128 & u4.__u ? void 0 : f4;
}
function B(n2) {
  n2 && (n2.__c && (n2.__c.__e = true), n2.__k && n2.__k.some(B));
}
function D(n2, u4, t3) {
  for (var i4 = 0; i4 < t3.length; i4++) J(t3[i4], t3[++i4], t3[++i4]);
  l.__c && l.__c(u4, n2), n2.some(function(u5) {
    try {
      n2 = u5.__h, u5.__h = [], n2.some(function(n3) {
        n3.call(u5);
      });
    } catch (n3) {
      l.__e(n3, u5.__v);
    }
  });
}
function E(n2) {
  return "object" != typeof n2 || null == n2 || n2.__b > 0 ? n2 : g(n2) ? n2.map(E) : void 0 !== n2.constructor ? null : m({}, n2);
}
function G(u4, t3, i4, r3, o3, e3, f4, c3, a3) {
  var s3, h3, p3, v3, y3, w3, _3, m3 = i4.props || d, k3 = t3.props, x2 = t3.type;
  if ("svg" == x2 ? o3 = "http://www.w3.org/2000/svg" : "math" == x2 ? o3 = "http://www.w3.org/1998/Math/MathML" : o3 || (o3 = "http://www.w3.org/1999/xhtml"), null != e3) {
    for (s3 = 0; s3 < e3.length; s3++) if ((y3 = e3[s3]) && "setAttribute" in y3 == !!x2 && (x2 ? y3.localName == x2 : 3 == y3.nodeType)) {
      u4 = y3, e3[s3] = null;
      break;
    }
  }
  if (null == u4) {
    if (null == x2) return document.createTextNode(k3);
    u4 = document.createElementNS(o3, x2, k3.is && k3), c3 && (l.__m && l.__m(t3, e3), c3 = false), e3 = null;
  }
  if (null == x2) m3 === k3 || c3 && u4.data == k3 || (u4.data = k3);
  else {
    if (e3 = "textarea" == x2 && null != k3.defaultValue ? null : e3 && n.call(u4.childNodes), !c3 && null != e3) for (m3 = {}, s3 = 0; s3 < u4.attributes.length; s3++) m3[(y3 = u4.attributes[s3]).name] = y3.value;
    for (s3 in m3) y3 = m3[s3], "dangerouslySetInnerHTML" == s3 ? p3 = y3 : "children" == s3 || s3 in k3 || "value" == s3 && "defaultValue" in k3 || "checked" == s3 && "defaultChecked" in k3 || N(u4, s3, null, y3, o3);
    for (s3 in k3) y3 = k3[s3], "children" == s3 ? v3 = y3 : "dangerouslySetInnerHTML" == s3 ? h3 = y3 : "value" == s3 ? w3 = y3 : "checked" == s3 ? _3 = y3 : c3 && "function" != typeof y3 || m3[s3] === y3 || N(u4, s3, y3, m3[s3], o3);
    if (h3) c3 || p3 && (h3.__html == p3.__html || h3.__html == u4.innerHTML) || (u4.innerHTML = h3.__html), t3.__k = [];
    else if (p3 && (u4.innerHTML = ""), L("template" == t3.type ? u4.content : u4, g(v3) ? v3 : [v3], t3, i4, r3, "foreignObject" == x2 ? "http://www.w3.org/1999/xhtml" : o3, e3, f4, e3 ? e3[0] : i4.__k && $(i4, 0), c3, a3), null != e3) for (s3 = e3.length; s3--; ) b(e3[s3]);
    c3 && "textarea" != x2 || (s3 = "value", "progress" == x2 && null == w3 ? u4.removeAttribute("value") : null != w3 && (w3 !== u4[s3] || "progress" == x2 && !w3 || "option" == x2 && w3 != m3[s3]) && N(u4, s3, w3, m3[s3], o3), s3 = "checked", null != _3 && _3 != u4[s3] && N(u4, s3, _3, m3[s3], o3));
  }
  return u4;
}
function J(n2, u4, t3) {
  try {
    if ("function" == typeof n2) {
      var i4 = "function" == typeof n2.__u;
      i4 && n2.__u(), i4 && null == u4 || (n2.__u = n2(u4));
    } else n2.current = u4;
  } catch (n3) {
    l.__e(n3, t3);
  }
}
function K(n2, u4, t3) {
  var i4, r3;
  if (l.unmount && l.unmount(n2), (i4 = n2.ref) && (i4.current && i4.current != n2.__e || J(i4, null, u4)), null != (i4 = n2.__c)) {
    if (i4.componentWillUnmount) try {
      i4.componentWillUnmount();
    } catch (n3) {
      l.__e(n3, u4);
    }
    i4.base = i4.__P = null;
  }
  if (i4 = n2.__k) for (r3 = 0; r3 < i4.length; r3++) i4[r3] && K(i4[r3], u4, t3 || "function" != typeof n2.type);
  t3 || b(n2.__e), n2.__c = n2.__ = n2.__e = void 0;
}
function Q(n2, l3, u4) {
  return this.constructor(n2, u4);
}
function R(u4, t3, i4) {
  var r3, o3, e3, f4;
  t3 == document && (t3 = document.documentElement), l.__ && l.__(u4, t3), o3 = (r3 = "function" == typeof i4) ? null : i4 && i4.__k || t3.__k, e3 = [], f4 = [], q(t3, u4 = (!r3 && i4 || t3).__k = k(S, null, [u4]), o3 || d, d, t3.namespaceURI, !r3 && i4 ? [i4] : o3 ? null : t3.firstChild ? n.call(t3.childNodes) : null, e3, !r3 && i4 ? i4 : o3 ? o3.__e : t3.firstChild, r3, f4), D(e3, u4, f4);
}
n = w.slice, l = { __e: function(n2, l3, u4, t3) {
  for (var i4, r3, o3; l3 = l3.__; ) if ((i4 = l3.__c) && !i4.__) try {
    if ((r3 = i4.constructor) && null != r3.getDerivedStateFromError && (i4.setState(r3.getDerivedStateFromError(n2)), o3 = i4.__d), null != i4.componentDidCatch && (i4.componentDidCatch(n2, t3 || {}), o3 = i4.__d), o3) return i4.__E = i4;
  } catch (l4) {
    n2 = l4;
  }
  throw n2;
} }, u = 0, t = function(n2) {
  return null != n2 && void 0 === n2.constructor;
}, C.prototype.setState = function(n2, l3) {
  var u4;
  u4 = null != this.__s && this.__s != this.state ? this.__s : this.__s = m({}, this.state), "function" == typeof n2 && (n2 = n2(m({}, u4), this.props)), n2 && m(u4, n2), null != n2 && this.__v && (l3 && this._sb.push(l3), A(this));
}, C.prototype.forceUpdate = function(n2) {
  this.__v && (this.__e = true, n2 && this.__h.push(n2), A(this));
}, C.prototype.render = S, i = [], o = "function" == typeof Promise ? Promise.prototype.then.bind(Promise.resolve()) : setTimeout, e = function(n2, l3) {
  return n2.__v.__b - l3.__v.__b;
}, H.__r = 0, f = Math.random().toString(8), c = "__d" + f, a = "__a" + f, s = /(PointerCapture)$|Capture$/i, h = 0, p = V(false), v = V(true), y = 0;

// node_modules/preact/hooks/dist/hooks.module.js
var t2;
var r2;
var u2;
var i2;
var o2 = 0;
var f2 = [];
var c2 = l;
var e2 = c2.__b;
var a2 = c2.__r;
var v2 = c2.diffed;
var l2 = c2.__c;
var m2 = c2.unmount;
var s2 = c2.__;
function p2(n2, t3) {
  c2.__h && c2.__h(r2, n2, o2 || t3), o2 = 0;
  var u4 = r2.__H || (r2.__H = { __: [], __h: [] });
  return n2 >= u4.__.length && u4.__.push({}), u4.__[n2];
}
function d2(n2) {
  return o2 = 1, h2(D2, n2);
}
function h2(n2, u4, i4) {
  var o3 = p2(t2++, 2);
  if (o3.t = n2, !o3.__c && (o3.__ = [i4 ? i4(u4) : D2(void 0, u4), function(n3) {
    var t3 = o3.__N ? o3.__N[0] : o3.__[0], r3 = o3.t(t3, n3);
    t3 !== r3 && (o3.__N = [r3, o3.__[1]], o3.__c.setState({}));
  }], o3.__c = r2, !r2.__f)) {
    var f4 = function(n3, t3, r3) {
      if (!o3.__c.__H) return true;
      var u5 = o3.__c.__H.__.filter(function(n4) {
        return n4.__c;
      });
      if (u5.every(function(n4) {
        return !n4.__N;
      })) return !c3 || c3.call(this, n3, t3, r3);
      var i5 = o3.__c.props !== n3;
      return u5.some(function(n4) {
        if (n4.__N) {
          var t4 = n4.__[0];
          n4.__ = n4.__N, n4.__N = void 0, t4 !== n4.__[0] && (i5 = true);
        }
      }), c3 && c3.call(this, n3, t3, r3) || i5;
    };
    r2.__f = true;
    var c3 = r2.shouldComponentUpdate, e3 = r2.componentWillUpdate;
    r2.componentWillUpdate = function(n3, t3, r3) {
      if (this.__e) {
        var u5 = c3;
        c3 = void 0, f4(n3, t3, r3), c3 = u5;
      }
      e3 && e3.call(this, n3, t3, r3);
    }, r2.shouldComponentUpdate = f4;
  }
  return o3.__N || o3.__;
}
function y2(n2, u4) {
  var i4 = p2(t2++, 3);
  !c2.__s && C2(i4.__H, u4) && (i4.__ = n2, i4.u = u4, r2.__H.__h.push(i4));
}
function _2(n2, u4) {
  var i4 = p2(t2++, 4);
  !c2.__s && C2(i4.__H, u4) && (i4.__ = n2, i4.u = u4, r2.__h.push(i4));
}
function A2(n2) {
  return o2 = 5, T2(function() {
    return { current: n2 };
  }, []);
}
function T2(n2, r3) {
  var u4 = p2(t2++, 7);
  return C2(u4.__H, r3) && (u4.__ = n2(), u4.__H = r3, u4.__h = n2), u4.__;
}
function j2() {
  for (var n2; n2 = f2.shift(); ) {
    var t3 = n2.__H;
    if (n2.__P && t3) try {
      t3.__h.some(z2), t3.__h.some(B2), t3.__h = [];
    } catch (r3) {
      t3.__h = [], c2.__e(r3, n2.__v);
    }
  }
}
c2.__b = function(n2) {
  r2 = null, e2 && e2(n2);
}, c2.__ = function(n2, t3) {
  n2 && t3.__k && t3.__k.__m && (n2.__m = t3.__k.__m), s2 && s2(n2, t3);
}, c2.__r = function(n2) {
  a2 && a2(n2), t2 = 0;
  var i4 = (r2 = n2.__c).__H;
  i4 && (u2 === r2 ? (i4.__h = [], r2.__h = [], i4.__.some(function(n3) {
    n3.__N && (n3.__ = n3.__N), n3.u = n3.__N = void 0;
  })) : (i4.__h.some(z2), i4.__h.some(B2), i4.__h = [], t2 = 0)), u2 = r2;
}, c2.diffed = function(n2) {
  v2 && v2(n2);
  var t3 = n2.__c;
  t3 && t3.__H && (t3.__H.__h.length && (1 !== f2.push(t3) && i2 === c2.requestAnimationFrame || ((i2 = c2.requestAnimationFrame) || w2)(j2)), t3.__H.__.some(function(n3) {
    n3.u && (n3.__H = n3.u), n3.u = void 0;
  })), u2 = r2 = null;
}, c2.__c = function(n2, t3) {
  t3.some(function(n3) {
    try {
      n3.__h.some(z2), n3.__h = n3.__h.filter(function(n4) {
        return !n4.__ || B2(n4);
      });
    } catch (r3) {
      t3.some(function(n4) {
        n4.__h && (n4.__h = []);
      }), t3 = [], c2.__e(r3, n3.__v);
    }
  }), l2 && l2(n2, t3);
}, c2.unmount = function(n2) {
  m2 && m2(n2);
  var t3, r3 = n2.__c;
  r3 && r3.__H && (r3.__H.__.some(function(n3) {
    try {
      z2(n3);
    } catch (n4) {
      t3 = n4;
    }
  }), r3.__H = void 0, t3 && c2.__e(t3, r3.__v));
};
var k2 = "function" == typeof requestAnimationFrame;
function w2(n2) {
  var t3, r3 = function() {
    clearTimeout(u4), k2 && cancelAnimationFrame(t3), setTimeout(n2);
  }, u4 = setTimeout(r3, 35);
  k2 && (t3 = requestAnimationFrame(r3));
}
function z2(n2) {
  var t3 = r2, u4 = n2.__c;
  "function" == typeof u4 && (n2.__c = void 0, u4()), r2 = t3;
}
function B2(n2) {
  var t3 = r2;
  n2.__c = n2.__(), r2 = t3;
}
function C2(n2, t3) {
  return !n2 || n2.length !== t3.length || t3.some(function(t4, r3) {
    return t4 !== n2[r3];
  });
}
function D2(n2, t3) {
  return "function" == typeof t3 ? t3(n2) : t3;
}

// node_modules/preact/jsx-runtime/dist/jsxRuntime.module.js
var f3 = 0;
var i3 = Array.isArray;
function u3(e3, t3, n2, o3, i4, u4) {
  t3 || (t3 = {});
  var a3, c3, p3 = t3;
  if ("ref" in p3) for (c3 in p3 = {}, t3) "ref" == c3 ? a3 = t3[c3] : p3[c3] = t3[c3];
  var l3 = { type: e3, props: p3, key: n2, ref: a3, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: --f3, __i: -1, __u: 0, __source: i4, __self: u4 };
  if ("function" == typeof e3 && (a3 = e3.defaultProps)) for (c3 in a3) void 0 === p3[c3] && (p3[c3] = a3[c3]);
  return l.vnode && l.vnode(l3), l3;
}

// src/ui/social.tsx
var BOARDS = [
  ["weeks", "Weeks in a row"],
  ["miles", "Distance this month"],
  ["volume", "Weight lifted this month"],
  ["hybrid", "Three-lift total"],
  ["bench", "Bench press max"],
  ["squat", "Squat max"],
  ["deadlift", "Deadlift max"],
  ["level", "Level"]
];
var weeksText = (n2) => n2 > 0 ? `${n2} week${n2 === 1 ? "" : "s"} in a row` : "No weeks in a row yet";
function MeCard({ handle, stats, actions }) {
  return /* @__PURE__ */ u3("section", { class: "pg-card cm-me", children: [
    /* @__PURE__ */ u3("h2", { children: handle }),
    /* @__PURE__ */ u3("p", { class: "k-sub", children: [
      "Level ",
      stats.level,
      " \xB7 ",
      weeksText(stats.weeks)
    ] }),
    /* @__PURE__ */ u3("dl", { class: "cm-stats", children: [["Bench", stats.bench], ["Squat", stats.squat], ["Deadlift", stats.deadlift], ["This month", stats.distance]].map(([l3, v3]) => /* @__PURE__ */ u3("div", { children: [
      /* @__PURE__ */ u3("dt", { children: l3 }),
      /* @__PURE__ */ u3("dd", { children: v3 })
    ] }, l3)) }),
    /* @__PURE__ */ u3("div", { class: "cm-actions", children: [
      /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-sm", "data-act": "edit", onClick: actions.editHandle, children: "Change name" }),
      /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-sm", "data-act": "push", onClick: actions.pushStats, children: "Update my numbers" }),
      /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-sm", "data-act": "leave", onClick: actions.leave, children: "Leave" })
    ] })
  ] });
}
function JoinCard({ actions }) {
  const [val, setVal] = d2("");
  return /* @__PURE__ */ u3("section", { class: "pg-card", children: [
    /* @__PURE__ */ u3("h2", { children: "Join the community" }),
    /* @__PURE__ */ u3("p", { class: "k-sub", children: "Pick a public name to appear on the leaderboards and post. People see that name, your level, lifts and distance. They never see your email, real name, body weight or notes." }),
    /* @__PURE__ */ u3("label", { class: "k-field", children: [
      "Public name",
      /* @__PURE__ */ u3("input", { type: "text", maxLength: 24, autocomplete: "off", value: val, onInput: (e3) => setVal(e3.target.value) })
    ] }),
    /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-main", onClick: () => actions.join(val), children: "Join" })
  ] });
}
function Leaderboards({ tab, rows, actions }) {
  return /* @__PURE__ */ u3("section", { class: "pg-sec", children: [
    /* @__PURE__ */ u3("h2", { children: "Leaderboard" }),
    /* @__PURE__ */ u3("label", { class: "k-field", children: [
      "Rank by",
      /* @__PURE__ */ u3("select", { value: tab, onChange: (e3) => actions.setLeaderTab(e3.target.value), children: BOARDS.map(([id, label]) => /* @__PURE__ */ u3("option", { value: id, selected: id === tab, children: label }, id)) })
    ] }),
    rows.length ? /* @__PURE__ */ u3("ol", { class: "cm-board", children: rows.map((r3) => /* @__PURE__ */ u3("li", { class: r3.me ? "me" : "", children: [
      /* @__PURE__ */ u3("span", { class: "cm-rank", children: r3.rank }),
      /* @__PURE__ */ u3("span", { class: "pg-row-name", children: [
        r3.handle,
        r3.me ? " (you)" : "",
        /* @__PURE__ */ u3("small", { children: [
          "Level ",
          r3.level
        ] })
      ] }),
      /* @__PURE__ */ u3("b", { children: r3.display })
    ] }, r3.uid || r3.rank)) }) : /* @__PURE__ */ u3("p", { class: "k-sub", children: "Nobody is on this board yet." })
  ] });
}
function Wall({ optedIn, posts, actions }) {
  const [text, setText2] = d2("");
  return /* @__PURE__ */ u3("section", { class: "pg-sec", children: [
    /* @__PURE__ */ u3("h2", { children: "Messages" }),
    optedIn ? /* @__PURE__ */ u3(S, { children: [
      /* @__PURE__ */ u3("label", { class: "k-field", children: [
        "Say something",
        /* @__PURE__ */ u3("textarea", { maxLength: 280, rows: 2, value: text, onInput: (e3) => setText2(e3.target.value) })
      ] }),
      /* @__PURE__ */ u3("div", { class: "cm-post-row", children: [
        /* @__PURE__ */ u3("span", { children: [
          text.length,
          "/280"
        ] }),
        /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-sm", disabled: !text.trim(), onClick: () => {
          actions.post(text);
          setText2("");
        }, children: "Post" })
      ] })
    ] }) : /* @__PURE__ */ u3("p", { class: "k-sub", children: "Join to post and react." }),
    posts.length ? posts.map((p3) => /* @__PURE__ */ u3("article", { class: "cm-msg", children: [
      /* @__PURE__ */ u3("p", { class: "cm-msg-by", children: [
        /* @__PURE__ */ u3("b", { children: p3.handle }),
        " \xB7 ",
        p3.ago
      ] }),
      /* @__PURE__ */ u3("p", { class: "cm-msg-text", children: p3.text }),
      /* @__PURE__ */ u3("div", { class: "cm-actions", children: [
        /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-sm", "data-act": "heart", "aria-pressed": p3.liked, "aria-label": `${p3.liked ? "Unlike" : "Like"} this message, ${p3.hearts} like${p3.hearts === 1 ? "" : "s"}`, onClick: () => actions.heart(p3.id), children: [
          p3.liked ? "Liked" : "Like",
          " \xB7 ",
          p3.hearts
        ] }),
        p3.own ? /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-sm k-btn-danger", "data-act": "delete", onClick: () => actions.del(p3.id), children: "Delete" }) : null
      ] })
    ] }, p3.id)) : /* @__PURE__ */ u3("p", { class: "k-sub", children: "No messages yet." })
  ] });
}
function SocialView(p3) {
  if (p3.mode !== "active") return /* @__PURE__ */ u3("div", { class: "cm", children: /* @__PURE__ */ u3("section", { class: "pg-card", children: [
    /* @__PURE__ */ u3("h2", { children: "Community" }),
    /* @__PURE__ */ u3("p", { class: "k-sub", children: p3.mode === "offline" ? "Community needs an internet connection and an account." : "Sign in to see leaderboards and messages." })
  ] }) });
  return /* @__PURE__ */ u3("div", { class: "cm", children: [
    p3.optedIn ? /* @__PURE__ */ u3(MeCard, { handle: p3.handle, stats: p3.myStats, actions: p3.actions }) : /* @__PURE__ */ u3(JoinCard, { actions: p3.actions }),
    /* @__PURE__ */ u3(Leaderboards, { tab: p3.leaderTab, rows: p3.leaderRows, actions: p3.actions }),
    /* @__PURE__ */ u3(Wall, { optedIn: p3.optedIn, posts: p3.posts, actions: p3.actions }),
    /* @__PURE__ */ u3("p", { class: "k-sub", children: [
      p3.totalAthletes > 0 ? `${p3.totalAthletes} ${p3.totalAthletes === 1 ? "person has" : "people have"} joined. ` : "",
      "Your numbers update when you save a workout."
    ] })
  ] });
}
function mountSocial(container, props) {
  R(/* @__PURE__ */ u3(SocialView, { ...props }), container);
}

// src/ui/kit.tsx
var FOCUSABLE = 'button:not([disabled]),[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
function useDialog(onClose) {
  const ref = A2(null);
  const close = A2(onClose);
  close.current = onClose;
  _2(() => {
    const el = ref.current, before = document.activeElement;
    if (!el) return;
    if (!el.contains(before)) el.focus();
    const key = (e3) => {
      if (e3.key === "Escape") {
        e3.preventDefault();
        e3.stopPropagation();
        close.current();
        return;
      }
      if (e3.key !== "Tab") return;
      const all = Array.from(el.querySelectorAll(FOCUSABLE)).filter((x2) => !x2.closest("[hidden]"));
      if (!all.length) return;
      const first = all[0], last = all[all.length - 1], cur = document.activeElement;
      if (e3.shiftKey && (cur === first || cur === el)) {
        e3.preventDefault();
        last.focus();
      } else if (!e3.shiftKey && cur === last) {
        e3.preventDefault();
        first.focus();
      }
    };
    el.addEventListener("keydown", key);
    return () => {
      el.removeEventListener("keydown", key);
      try {
        if (before && before.isConnected) before.focus();
      } catch {
      }
    };
  }, []);
  return ref;
}
function dragToClose(el, close) {
  let y0 = -1, x0 = 0, t0 = 0, dy = 0, on = false;
  const typing = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "") && el.contains(document.activeElement);
  const held = (n2) => {
    for (; n2 && n2 !== el.parentElement; n2 = n2.parentElement) if (n2.scrollTop > 0 || /^(INPUT|TEXTAREA|SELECT|CANVAS)$/.test(n2.tagName)) return true;
    return false;
  };
  const start = (e3) => {
    const t3 = e3.touches[0];
    on = false;
    dy = 0;
    y0 = e3.touches.length === 1 && !typing() && !held(e3.target) ? t3.clientY : -1;
    x0 = t3.clientX;
    t0 = Date.now();
  };
  const move = (e3) => {
    if (y0 < 0) return;
    const t3 = e3.touches[0], dx = Math.abs(t3.clientX - x0);
    dy = t3.clientY - y0;
    if (!on) {
      if (Math.abs(dy) < 8 && dx < 8) return;
      if (dy <= 0 || dx > dy) {
        y0 = -1;
        return;
      }
      on = true;
      el.style.transition = "none";
    }
    e3.preventDefault();
    el.style.transform = `translateY(${Math.max(0, dy)}px)`;
  };
  const end = () => {
    if (!on) return;
    on = false;
    y0 = -1;
    const go = dy > 120 || dy > 40 && dy / Math.max(1, Date.now() - t0) > 0.6;
    el.style.transition = "transform .18s ease";
    el.style.transform = go ? "translateY(100%)" : "";
    if (go) setTimeout(close, 170);
  };
  el.addEventListener("touchstart", start, { passive: true });
  el.addEventListener("touchmove", move, { passive: false });
  el.addEventListener("touchend", end);
  el.addEventListener("touchcancel", end);
  return () => {
    el.removeEventListener("touchstart", start);
    el.removeEventListener("touchmove", move);
    el.removeEventListener("touchend", end);
    el.removeEventListener("touchcancel", end);
  };
}
function Sheet(p3) {
  const ref = useDialog(p3.onClose);
  const close = A2(p3.onClose);
  close.current = p3.onClose;
  _2(() => ref.current ? dragToClose(ref.current, () => close.current()) : void 0, []);
  return /* @__PURE__ */ u3("div", { class: "k-backdrop", onClick: (e3) => {
    if (e3.target === e3.currentTarget) p3.onClose();
  }, children: /* @__PURE__ */ u3("div", { class: `k-sheet sp-sheet ${p3.full ? "k-sheet-full" : ""}`, role: "dialog", "aria-modal": "true", "aria-label": p3.title, tabIndex: -1, ref, children: [
    /* @__PURE__ */ u3("div", { class: "k-sheet-head", children: [
      /* @__PURE__ */ u3("h2", { class: "k-sheet-title", children: p3.title }),
      /* @__PURE__ */ u3("button", { type: "button", class: "k-x", "aria-label": "Close", onClick: p3.onClose, children: "\xD7" })
    ] }),
    p3.children
  ] }) });
}
function Stepper(p3) {
  return /* @__PURE__ */ u3("div", { class: `k-stepper sp-adjust ${p3.big ? "k-stepper-big" : ""}`, role: "group", "aria-label": p3.name, children: [
    /* @__PURE__ */ u3("button", { type: "button", class: "k-step", "aria-label": `Decrease ${p3.name}`, onClick: () => p3.onStep(-1), children: "\u2212" }),
    /* @__PURE__ */ u3("div", { class: "k-stepper-val", "aria-live": "polite", children: [
      /* @__PURE__ */ u3("b", { children: p3.value }),
      /* @__PURE__ */ u3("span", { children: p3.label }),
      p3.children
    ] }),
    /* @__PURE__ */ u3("button", { type: "button", class: "k-step", "aria-label": `Increase ${p3.name}`, onClick: () => p3.onStep(1), children: "+" })
  ] });
}
var FEELS = [["easy", "Too easy", "Easy"], ["ok", "Just right", "Solid"], ["hard", "Too hard", "Grind"]];
var feelLabel = (v3, coached) => {
  const f4 = FEELS.find((x2) => x2[0] === v3);
  return f4 ? f4[coached ? 1 : 2] : "";
};
function FeelRow(p3) {
  return /* @__PURE__ */ u3("div", { class: "k-feel", role: "radiogroup", "aria-label": p3.question, children: [
    /* @__PURE__ */ u3("p", { class: "k-feel-q", children: p3.question }),
    /* @__PURE__ */ u3("div", { class: "k-feel-row", children: FEELS.map(([v3, c3, pro]) => /* @__PURE__ */ u3("button", { type: "button", role: "radio", "aria-checked": p3.value === v3, class: `sp-feel ${p3.value === v3 ? "on" : ""}`, onClick: () => p3.onPick(v3), children: p3.coached ? c3 : pro }, v3)) })
  ] });
}
function clockText(sec) {
  const s3 = Math.max(0, Math.round(sec)), h3 = Math.floor(s3 / 3600), m3 = Math.floor(s3 % 3600 / 60), ss = String(s3 % 60).padStart(2, "0");
  return h3 ? `${h3}:${String(m3).padStart(2, "0")}:${ss}` : `${m3}:${ss}`;
}
function parseClock(raw) {
  const v3 = raw.trim();
  if (/^\d+([.,]\d+)?$/.test(v3)) return Math.round(Number(v3.replace(",", ".")) * 60);
  const p3 = v3.split(":").map(Number);
  if (p3.length < 2 || p3.length > 3 || p3.some((n2) => !Number.isFinite(n2) || n2 < 0)) return 0;
  return p3.reduce((t3, n2) => t3 * 60 + n2, 0);
}

// src/ui/profile-settings.tsx
function Num({ label, value, step, onInput }) {
  const [typed, setTyped] = d2(false);
  return /* @__PURE__ */ u3("label", { class: "k-field", children: [
    label,
    /* @__PURE__ */ u3("input", { type: "number", inputMode: "decimal", step: step || "any", placeholder: "\u2013", value: !typed && Number(value) === 0 ? "" : value, onInput: (e3) => {
      setTyped(true);
      onInput(e3.target.value);
    } })
  ] });
}
function Toggle({ id, checked, onChange, title, desc }) {
  return /* @__PURE__ */ u3("label", { class: "set-toggle", for: id, children: [
    /* @__PURE__ */ u3("span", { children: [
      /* @__PURE__ */ u3("b", { children: title }),
      /* @__PURE__ */ u3("small", { children: desc })
    ] }),
    /* @__PURE__ */ u3("input", { id, type: "checkbox", role: "switch", checked, onChange: (e3) => onChange(e3.target.checked) })
  ] });
}
function Pick({ label, value, options, onPick, hint }) {
  return /* @__PURE__ */ u3("label", { class: "k-field", children: [
    label,
    /* @__PURE__ */ u3("select", { value, onChange: (e3) => onPick(e3.target.value), children: options.map(([v3, l3]) => /* @__PURE__ */ u3("option", { value: v3, selected: v3 === value, children: l3 }, v3)) }),
    hint ? /* @__PURE__ */ u3("span", { class: "set-hint", children: hint }) : null
  ] });
}
var EQUIP = [["gym", "Gym"], ["home", "Home"]];
var QUICK = [["0", "Full session"], ["15", "About 15 minutes, first two exercises"]];
var MODES = [["coached", "Coached: short and plain"], ["pro", "Pro: every number"]];
var ACCENTS = [["ember", "Orange"], ["ocean", "Blue"], ["forest", "Green"], ["violet", "Purple"]];
var name = (o3, v3) => (o3.find((x2) => x2[0] === v3) || ["", ""])[1];
function ProfileSettings(props) {
  const [f4, setF] = d2(props.initial), [open, setOpen] = d2(null);
  const set = (k3, v3) => setF((p3) => ({ ...p3, [k3]: v3 }));
  const u4 = props.massLabel, a3 = props.actions, or = (v3) => Number(v3) > 0 ? v3 : "\u2013";
  const rows = [
    ["lifts", "Lifts and run", [f4.bench, f4.squat, f4.dead].some((x2) => Number(x2) > 0) ? `${or(f4.bench)} / ${or(f4.squat)} / ${or(f4.dead)} ${u4}` : "Not set", "strength bench squat deadlift one rep max 1rm run pace mile"],
    ["body", "Body", Number(f4.weight) > 0 ? `${f4.weight} ${u4}` : "Not set", "weight goal measurements waist hips shoulders body fat neck age sex pregnancy postpartum life stage"],
    ["training", "Training", `${name(EQUIP, f4.equipment)}${f4.quick === "15" ? ", short sessions" : ""}`, "equipment gym home dumbbells barbell bench rack bands session style quick time"],
    ["look", "Look and units", `${f4.light ? "Light" : "Dark"}, ${f4.units === "metric" ? "kg" : "lb"}`, "appearance theme light dark oled black accent color units metric imperial kg lb coached pro mode"],
    ["workout", "During workouts", f4.audioCues ? "Sound on" : "Sound off", "audio cues voice altitude swipe tabs"],
    ["privacy", "Privacy", f4.biometric ? "Locked" : "", "share maxes partners biometric lock face id touch id"],
    ["tuning", "Load tuning", "", "adaptation reset multiplier advanced"]
  ];
  const typed = open === "lifts" || open === "body" || open === "tuning";
  const close = () => {
    setOpen(null);
    if (typed) setF(props.initial);
    else if (JSON.stringify(f4) !== JSON.stringify(props.initial)) a3.save(f4);
  };
  const save = () => {
    setOpen(null);
    a3.save(f4);
  };
  return /* @__PURE__ */ u3("div", { id: "settings-profile", children: [
    /* @__PURE__ */ u3("div", { class: "set-group", children: rows.map(([id, label, value, k3]) => /* @__PURE__ */ u3("div", { class: "settings-section", "data-k": k3, children: /* @__PURE__ */ u3("button", { type: "button", class: "set-row", onClick: () => setOpen(id), children: [
      /* @__PURE__ */ u3("span", { children: label }),
      /* @__PURE__ */ u3("span", { class: "set-val", children: value }),
      /* @__PURE__ */ u3("span", { class: "pg-chev", "aria-hidden": "true", children: "\u203A" })
    ] }) }, id)) }),
    open ? /* @__PURE__ */ u3(Sheet, { title: rows.find((r3) => r3[0] === open)[1], onClose: close, children: [
      open === "lifts" ? /* @__PURE__ */ u3(S, { children: [
        /* @__PURE__ */ u3("p", { class: "k-sub", children: "The most you can lift once. A good guess is fine: the plan adjusts as you log." }),
        /* @__PURE__ */ u3("div", { class: "rec-fields", children: [
          /* @__PURE__ */ u3(Num, { label: `Bench (${u4})`, value: f4.bench, onInput: (v3) => set("bench", v3) }),
          /* @__PURE__ */ u3(Num, { label: `Squat (${u4})`, value: f4.squat, onInput: (v3) => set("squat", v3) }),
          /* @__PURE__ */ u3(Num, { label: `Deadlift (${u4})`, value: f4.dead, onInput: (v3) => set("dead", v3) }),
          /* @__PURE__ */ u3("label", { class: "k-field", children: [
            "4-mile time",
            /* @__PURE__ */ u3("input", { class: "input-mmss", value: f4.run, placeholder: "35:00", autocomplete: "off", spellcheck: false, onInput: (e3) => set("run", e3.target.value) })
          ] })
        ] })
      ] }) : null,
      open === "body" ? /* @__PURE__ */ u3(S, { children: [
        /* @__PURE__ */ u3("div", { class: "rec-fields", children: [
          /* @__PURE__ */ u3(Num, { label: `Weight (${u4})`, value: f4.weight, onInput: (v3) => set("weight", v3) }),
          /* @__PURE__ */ u3(Num, { label: `Goal weight (${u4})`, value: f4.goalWt, onInput: (v3) => set("goalWt", v3) }),
          /* @__PURE__ */ u3(Num, { label: "Age", step: "1", value: f4.age, onInput: (v3) => set("age", v3) }),
          /* @__PURE__ */ u3(Pick, { label: "Sex", value: f4.sex, options: [["male", "Male"], ["female", "Female"]], onPick: (v3) => set("sex", v3) })
        ] }),
        /* @__PURE__ */ u3(Pick, { label: "Pregnancy", value: f4.lifeStage, options: [["general", "Not applicable"], ["pregnancy", "Pregnant"], ["postpartum", "Postpartum"]], onPick: (v3) => set("lifeStage", v3) }),
        /* @__PURE__ */ u3("details", { class: "run-more", children: [
          /* @__PURE__ */ u3("summary", { children: "Measurements" }),
          /* @__PURE__ */ u3("div", { class: "rec-fields", children: [
            /* @__PURE__ */ u3(Num, { label: "Waist (in)", step: "0.1", value: f4.waist, onInput: (v3) => set("waist", v3) }),
            /* @__PURE__ */ u3(Num, { label: "Hips (in)", step: "0.1", value: f4.hips, onInput: (v3) => set("hips", v3) }),
            /* @__PURE__ */ u3(Num, { label: "Shoulders (in)", step: "0.1", value: f4.shoulders, onInput: (v3) => set("shoulders", v3) }),
            /* @__PURE__ */ u3(Num, { label: "Neck (in)", step: "0.1", value: f4.neck, onInput: (v3) => set("neck", v3) }),
            /* @__PURE__ */ u3(Num, { label: "Body fat %", step: "0.1", value: f4.bodyFat, onInput: (v3) => set("bodyFat", v3) })
          ] })
        ] })
      ] }) : null,
      open === "training" ? /* @__PURE__ */ u3(S, { children: [
        /* @__PURE__ */ u3(Pick, { label: "Where you usually train", value: f4.equipment, options: EQUIP, onPick: (v3) => set("equipment", v3) }),
        /* @__PURE__ */ u3("div", { class: "k-field", children: [
          "Home equipment",
          /* @__PURE__ */ u3("button", { type: "button", class: "set-row hk-row", onClick: () => {
            close();
            a3.openHomeKit();
          }, children: [
            /* @__PURE__ */ u3("span", { children: props.homeKit }),
            /* @__PURE__ */ u3("span", { class: "set-val" }),
            /* @__PURE__ */ u3("span", { class: "pg-chev", "aria-hidden": "true", children: "\u203A" })
          ] })
        ] }),
        /* @__PURE__ */ u3(Pick, { label: "Session style", value: f4.style, options: [["balanced", "Balanced"], ["burner", "Burner (10 to 20 minutes)"]], onPick: (v3) => set("style", v3) }),
        /* @__PURE__ */ u3(Pick, { label: "When time is tight", value: f4.quick, options: QUICK, onPick: (v3) => set("quick", v3) })
      ] }) : null,
      open === "look" ? /* @__PURE__ */ u3(S, { children: [
        /* @__PURE__ */ u3(Pick, { label: "Detail", value: f4.uiMode, options: MODES, hint: "Same plan either way.", onPick: (v3) => {
          set("uiMode", v3);
          a3.applyUiMode(v3);
        } }),
        /* @__PURE__ */ u3(Pick, { label: "Weight units", value: f4.units, options: [["imperial", "Pounds (lb)"], ["metric", "Kilograms (kg)"]], onPick: (v3) => {
          set("units", v3);
          a3.applyUnits(v3);
        } }),
        /* @__PURE__ */ u3(Pick, { label: "Accent color", value: f4.accent, options: ACCENTS, onPick: (v3) => {
          set("accent", v3);
          a3.applyAccent(v3);
        } }),
        /* @__PURE__ */ u3(Toggle, { id: "s-light", checked: f4.light, title: "Light mode", desc: "Bright background", onChange: (v3) => {
          set("light", v3);
          a3.applyAppearance(v3, f4.oled);
        } }),
        /* @__PURE__ */ u3(Toggle, { id: "s-oled", checked: f4.oled, title: "True black", desc: "Saves battery on some phones", onChange: (v3) => {
          set("oled", v3);
          a3.applyAppearance(f4.light, v3);
        } })
      ] }) : null,
      open === "workout" ? /* @__PURE__ */ u3(S, { children: [
        /* @__PURE__ */ u3(Toggle, { id: "s-audio-cues", checked: f4.audioCues, title: "Audio cues", desc: "Says the next set when rest ends, and calls run changes", onChange: (v3) => {
          set("audioCues", v3);
          a3.setAudioCues(v3);
        } }),
        /* @__PURE__ */ u3(Toggle, { id: "s-altitude", checked: f4.altitude, title: "Training at altitude", desc: "Slows target run paces by 5%", onChange: (v3) => {
          set("altitude", v3);
          a3.setAltitude(v3);
        } }),
        /* @__PURE__ */ u3(Toggle, { id: "s-tab-swipe", checked: f4.tabSwipe, title: "Swipe between tabs", desc: "Turn off if it gets in the way of scrolling", onChange: (v3) => set("tabSwipe", v3) })
      ] }) : null,
      open === "privacy" ? /* @__PURE__ */ u3(S, { children: [
        /* @__PURE__ */ u3(Toggle, { id: "s-share-maxes", checked: f4.shareMaxes, title: "Share maxes with gym partners", desc: "Lets shared workouts set each person's load", onChange: (v3) => set("shareMaxes", v3) }),
        props.biometricAvailable ? /* @__PURE__ */ u3(Toggle, { id: "s-biometric", checked: f4.biometric, title: "Biometric lock", desc: "Ask for Face ID or Touch ID when the app opens", onChange: async (v3) => {
          const ok = await a3.setBiometric(v3);
          set("biometric", v3 ? !!ok : false);
        } }) : null
      ] }) : null,
      open === "tuning" ? /* @__PURE__ */ u3(S, { children: [
        /* @__PURE__ */ u3("p", { class: "k-sub", children: "These start at 1.000 and move as you log. Reset them only if loads feel wrong across the board." }),
        /* @__PURE__ */ u3("ul", { class: "pg-recent", children: [["Bench", props.adapt.bench], ["Squat", props.adapt.squat], ["Deadlift", props.adapt.dead], ["Run", props.adapt.run]].map(([l3, v3]) => /* @__PURE__ */ u3("li", { children: [
          /* @__PURE__ */ u3("span", { children: l3 }),
          /* @__PURE__ */ u3("span", { children: v3.toFixed(3) })
        ] }, l3)) }),
        /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", onClick: () => a3.resetAdaptation(), children: "Reset to 1.000" })
      ] }) : null,
      open === "lifts" || open === "body" ? /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-main", onClick: save, children: "Save" }) : open === "tuning" ? null : /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-main", onClick: close, children: "Done" })
    ] }) : null
  ] });
}
function mountProfileSettings(container, props) {
  R(/* @__PURE__ */ u3(ProfileSettings, { ...props }), container);
}

// src/ui/plan.tsx
function Html({ html }) {
  return /* @__PURE__ */ u3("div", { style: "display:contents", dangerouslySetInnerHTML: { __html: html } });
}
function ExRow({ ex, day, drag, setDrag, over, setOver, reorder }) {
  const isDragging = !!drag && drag.eid === ex.eid && drag.date === day.dateIso;
  const isOver = over === ex.eid && !!drag && drag.date === day.dateIso && drag.eid !== ex.eid;
  const cls = "pw-ex-row pw-ex-drag" + (isDragging ? " pw-ex-dragging" : "") + (isOver ? " pw-ex-drop-over" : "");
  return /* @__PURE__ */ u3(
    "div",
    {
      class: cls,
      draggable: true,
      "data-date": day.dateIso,
      "data-eid": ex.eid,
      onDragStart: (e3) => {
        setDrag({ eid: ex.eid, date: day.dateIso });
        try {
          e3.dataTransfer.setData("text/plain", ex.eid);
          e3.dataTransfer.effectAllowed = "move";
        } catch {
        }
      },
      onDragOver: (e3) => {
        if (!drag || drag.date !== day.dateIso) return;
        e3.preventDefault();
        try {
          e3.dataTransfer.dropEffect = "move";
        } catch {
        }
        if (over !== ex.eid) setOver(ex.eid);
      },
      onDragLeave: () => {
        if (over === ex.eid) setOver(null);
      },
      onDrop: (e3) => {
        if (!drag || drag.date !== day.dateIso) return;
        e3.preventDefault();
        const fromEid = drag.eid;
        setOver(null);
        if (fromEid && fromEid !== ex.eid) reorder(day.dateIso, fromEid, ex.eid);
      },
      onDragEnd: () => {
        setDrag(null);
        setOver(null);
      },
      children: [
        /* @__PURE__ */ u3("span", { class: "pw-ex-drag-hint", "aria-hidden": "true", title: "Drag to reorder", children: "\u22EE\u22EE" }),
        /* @__PURE__ */ u3("span", { class: `pw-phase-tag ${day.phaseClass}`, title: day.phaseName, children: day.phaseAbbrev }),
        /* @__PURE__ */ u3("div", { class: "pw-ex-main", children: [
          /* @__PURE__ */ u3("b", { children: ex.name }),
          /* @__PURE__ */ u3("span", { dangerouslySetInnerHTML: { __html: ex.rx } })
        ] })
      ]
    }
  );
}
function DayCard({ day, drag, setDrag, over, setOver, reorder }) {
  return /* @__PURE__ */ u3(
    "div",
    {
      class: "pw-day" + (day.isToday ? " pw-day-today" : ""),
      style: `border-left:3px solid ${day.phaseColor};padding-left:10px;border-radius:8px;box-sizing:border-box`,
      children: [
        /* @__PURE__ */ u3("div", { class: "pw-day-label", children: [
          /* @__PURE__ */ u3("span", { class: "pw-date-line", style: `color:${day.phaseColor}`, children: day.dateLong }),
          " ",
          /* @__PURE__ */ u3("span", { class: "pw-day-dow", children: day.dow }),
          " ",
          /* @__PURE__ */ u3("span", { class: "pw-meta-muted", children: [
            "\xB7 Sess ",
            day.sessIdx,
            "/",
            day.total
          ] }),
          day.isToday ? /* @__PURE__ */ u3(S, { children: [
            " ",
            /* @__PURE__ */ u3("span", { class: "badge badge-ice pw-today-badge", children: "Today" })
          ] }) : null,
          day.estMin > 0 ? /* @__PURE__ */ u3(S, { children: [
            " ",
            /* @__PURE__ */ u3("span", { class: "pw-est-min", title: "Rough session length", children: [
              "~",
              day.estMin,
              " min"
            ] })
          ] }) : null,
          " ",
          /* @__PURE__ */ u3("span", { class: "badge pw-focus-badge", title: "Session theme", children: day.focusHead })
        ] }),
        day.recovery ? /* @__PURE__ */ u3("div", { class: "pw-ex-row pw-ex-recovery", children: [
          /* @__PURE__ */ u3("span", { class: `pw-phase-tag ${day.phaseClass}`, title: day.phaseName, children: day.phaseAbbrev }),
          /* @__PURE__ */ u3("span", { children: "Recovery \u2014 walk or easy mobility" })
        ] }) : day.exercises.map((ex) => /* @__PURE__ */ u3(ExRow, { ex, day, drag, setDrag, over, setOver, reorder }, ex.eid)),
        day.finisher ? /* @__PURE__ */ u3("div", { class: "pw-finisher-block", role: "group", "aria-label": "Finisher", children: [
          /* @__PURE__ */ u3("span", { class: "pw-finisher-label", children: "Finisher" }),
          /* @__PURE__ */ u3("div", { class: "pw-finisher-txt", children: day.finisher })
        ] }) : null
      ]
    }
  );
}
function WeekCard({ wk, drag, setDrag, over, setOver, a: a3 }) {
  return /* @__PURE__ */ u3("div", { class: "pw-card" + (wk.isCurrent ? " pw-current" : ""), children: [
    /* @__PURE__ */ u3("div", { class: "pw-head", "data-w": wk.week, onClick: () => a3.toggleWeek(wk.week), children: [
      /* @__PURE__ */ u3("span", { class: "arrow" + (wk.isOpen ? " open" : ""), children: "\u25B8" }),
      /* @__PURE__ */ u3("span", { style: "font-weight:700;font-size:13px", children: [
        "Week ",
        wk.week
      ] }),
      /* @__PURE__ */ u3("span", { class: `badge ${wk.phaseBadgeClass}`, style: "font-size:9px", children: [
        wk.phaseName,
        wk.deload ? " \xB7 Deload" : ""
      ] }),
      wk.isCurrent ? /* @__PURE__ */ u3("span", { class: "badge badge-ice", style: "font-size:9px", children: "This training week" }) : null,
      /* @__PURE__ */ u3("span", { style: "font-size:10px;color:var(--text3);margin-left:auto", children: wk.logLabel })
    ] }),
    /* @__PURE__ */ u3("div", { class: "pw-body" + (wk.isOpen ? " open" : ""), children: wk.isOpen ? wk.days && wk.days.length ? /* @__PURE__ */ u3(S, { children: [
      /* @__PURE__ */ u3(Html, { html: wk.rhythmHtml }),
      wk.days.map((day) => /* @__PURE__ */ u3(DayCard, { day, drag, setDrag, over, setOver, reorder: a3.reorder }, day.dateIso))
    ] }) : /* @__PURE__ */ u3("div", { class: "pw-ex-row", style: "color:var(--text3)", children: wk.emptyReason }) : null })
  ] });
}
function PlanView(props) {
  const a3 = props.actions;
  const c3 = props.context;
  const hm = props.heatmap;
  const ws = props.women;
  const [drag, setDrag] = d2(null);
  const [over, setOver] = d2(null);
  return /* @__PURE__ */ u3("div", { class: "plan-root", children: [
    /* @__PURE__ */ u3("div", { class: "section", children: [
      /* @__PURE__ */ u3("div", { class: "plan-context-card card section plan-signature", children: /* @__PURE__ */ u3("div", { class: "plan-context-inner", children: [
        /* @__PURE__ */ u3("div", { children: [
          /* @__PURE__ */ u3("div", { class: "plan-context-kicker", children: "Every week of your plan" }),
          /* @__PURE__ */ u3("div", { class: "plan-context-title", children: [
            "Week ",
            c3.week,
            " of ",
            props.weekCount,
            " \xB7 ",
            c3.phaseName
          ] }),
          /* @__PURE__ */ u3("div", { class: "plan-context-sub", children: [
            c3.slots,
            " session",
            c3.slotsPlural ? "s" : "",
            " per training week \xB7 loads follow your logs"
          ] })
        ] }),
        /* @__PURE__ */ u3("div", { class: "row", style: "gap:8px;flex-wrap:wrap", children: [
          /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-secondary-solid btn-sm", id: "plan-jump-current", onClick: () => a3.jumpCurrent(), children: "Open this week" }),
          /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-sm btn-ghost", id: "plan-compact-toggle", onClick: () => a3.toggleCompact(), children: props.toggleLabel })
        ] })
      ] }) }),
      /* @__PURE__ */ u3(Html, { html: props.anchorSummaryHtml }),
      ws ? /* @__PURE__ */ u3("div", { class: "card plan-hide-simple", style: "margin-bottom:10px;border-left:3px solid var(--mint)", children: [
        /* @__PURE__ */ u3("div", { class: "card-h", children: [
          /* @__PURE__ */ u3("h2", { children: "Women's program summary" }),
          /* @__PURE__ */ u3("span", { class: "badge badge-mint", children: ws.label })
        ] }),
        /* @__PURE__ */ u3("div", { style: "font-size:12px;color:var(--text2);margin-bottom:8px", children: [
          "Baseline: ",
          /* @__PURE__ */ u3("b", { style: "color:var(--text)", children: ws.tier }),
          " \xB7 Life stage: ",
          /* @__PURE__ */ u3("b", { style: "color:var(--text)", children: ws.life }),
          " \xB7 Equipment: ",
          /* @__PURE__ */ u3("b", { style: "color:var(--text)", children: ws.eq }),
          " \xB7 Session style: ",
          /* @__PURE__ */ u3("b", { style: "color:var(--text)", children: ws.style })
        ] }),
        /* @__PURE__ */ u3("div", { style: "display:grid;gap:4px", children: ws.tracks.map((t3, i4) => /* @__PURE__ */ u3("div", { style: "font-size:11px;color:var(--text2)", children: [
          "\u2022 ",
          t3
        ] }, i4)) }),
        ws.fa.length ? /* @__PURE__ */ u3("div", { style: "margin-top:8px;font-size:10px;color:var(--text3)", children: [
          "Goals: ",
          ws.fa.join(" \xB7 ")
        ] }) : null
      ] }) : null,
      hm ? /* @__PURE__ */ u3("div", { class: "card plan-hide-simple", style: "margin-bottom:10px", children: [
        /* @__PURE__ */ u3("div", { class: "card-h", children: /* @__PURE__ */ u3("h2", { children: "Where this block hits hardest" }) }),
        /* @__PURE__ */ u3("p", { style: "font-size:11px;color:var(--text3);margin:0 0 8px;line-height:1.45", children: "Share of this block's sessions that train each area \u2014 higher % = more emphasis over the block." }),
        /* @__PURE__ */ u3("div", { class: "row", style: "gap:14px", children: [
          /* @__PURE__ */ u3("div", { style: "font-size:11px;color:var(--text2)", children: [
            "Glutes ",
            /* @__PURE__ */ u3("b", { style: "color:var(--mint)", children: [
              hm.glutes,
              "%"
            ] })
          ] }),
          /* @__PURE__ */ u3("div", { style: "font-size:11px;color:var(--text2)", children: [
            "Core ",
            /* @__PURE__ */ u3("b", { style: "color:var(--mint)", children: [
              hm.core,
              "%"
            ] })
          ] }),
          /* @__PURE__ */ u3("div", { style: "font-size:11px;color:var(--text2)", children: [
            "Back ",
            /* @__PURE__ */ u3("b", { style: "color:var(--mint)", children: [
              hm.back,
              "%"
            ] })
          ] }),
          /* @__PURE__ */ u3("div", { style: "font-size:11px;color:var(--text2)", children: [
            "Posture ",
            /* @__PURE__ */ u3("b", { style: "color:var(--mint)", children: [
              hm.posture,
              "%"
            ] })
          ] })
        ] })
      ] }) : null,
      /* @__PURE__ */ u3("div", { class: "plan-timeline-wrap plan-hide-simple", children: [
        /* @__PURE__ */ u3("div", { class: "timeline", role: "list", "aria-label": "Training weeks", children: props.timeline.map((t3) => /* @__PURE__ */ u3(
          "div",
          {
            class: `tl-wk ${t3.phaseClass} ${t3.current ? "current" : ""} ${t3.complete ? "complete" : ""}`,
            "data-w": t3.week,
            role: "listitem",
            title: `Week ${t3.week} \xB7 ${t3.phaseName}${t3.deload ? " \xB7 Deload" : ""}`,
            onClick: () => a3.selectWeek(t3.week),
            children: t3.week
          },
          t3.week
        )) }),
        /* @__PURE__ */ u3("p", { class: "plan-timeline-hint", children: "Tap a number to expand that week." })
      ] }),
      /* @__PURE__ */ u3("p", { class: "plan-hide-simple", style: "font-size:11px;color:var(--text3);margin:8px 0 0;line-height:1.45", children: [
        "Weeks are ",
        /* @__PURE__ */ u3("b", { style: "color:var(--text2)", children: "training weeks" }),
        " (",
        c3.slots,
        " session",
        c3.slotsPlural ? "s" : "",
        " each, in order from your start date \u2014 not Mon\u2013Sun buckets)."
      ] }),
      props.lightWeeks.length ? /* @__PURE__ */ u3("p", { class: "plan-hide-simple", style: "font-size:12px;color:var(--text2);margin:8px 0 0", children: [
        "Lighter ",
        props.lightWeeks.length > 1 ? "weeks" : "week",
        ": ",
        props.lightWeeks.join(", "),
        "."
      ] }) : null,
      /* @__PURE__ */ u3(Html, { html: props.nextDotsHtml })
    ] }),
    /* @__PURE__ */ u3("div", { class: "stack", id: "pw-list", children: props.weeks.map((wk) => /* @__PURE__ */ u3(WeekCard, { wk, drag, setDrag, over, setOver, a: a3 }, wk.week)) })
  ] });
}
function mountPlan(container, props) {
  R(/* @__PURE__ */ u3(PlanView, { ...props }), container);
}

// src/ui/exercise-card.tsx
function Html2({ html }) {
  return /* @__PURE__ */ u3("div", { style: "display:contents", dangerouslySetInnerHTML: { __html: html } });
}
function Stepper2({ id, value, delta, min, step, label, repLab, onStep }) {
  return /* @__PURE__ */ u3("div", { children: [
    /* @__PURE__ */ u3("label", { children: label ?? repLab }),
    /* @__PURE__ */ u3("div", { class: "stepper", children: [
      /* @__PURE__ */ u3("button", { type: "button", class: "step-btn", "data-target": id, "data-delta": -delta, onClick: (e3) => onStep(e3.currentTarget), children: "\u2212" }),
      /* @__PURE__ */ u3("input", { type: "number", class: "input-sm", id, value, min, step }),
      /* @__PURE__ */ u3("button", { type: "button", class: "step-btn", "data-target": id, "data-delta": delta, onClick: (e3) => onStep(e3.currentTarget), children: "+" })
    ] })
  ] });
}
function LoadCol({ id, val, wStep, unit, i: i4, onStep }) {
  return /* @__PURE__ */ u3("div", { children: [
    /* @__PURE__ */ u3("label", { children: [
      "Load (",
      unit,
      ")"
    ] }),
    /* @__PURE__ */ u3("div", { class: "stepper", children: [
      /* @__PURE__ */ u3("button", { type: "button", class: "step-btn", "data-target": id, "data-delta": -wStep, onClick: (e3) => onStep(e3.currentTarget), children: "\u2212" }),
      /* @__PURE__ */ u3("input", { type: "number", class: "input-sm", id, value: val, min: "0", step: "any" }),
      /* @__PURE__ */ u3("button", { type: "button", class: "step-btn", "data-target": id, "data-delta": wStep, onClick: (e3) => onStep(e3.currentTarget), children: "+" }),
      /* @__PURE__ */ u3("button", { type: "button", class: "icon-btn q-load-helper", "data-i": i4, title: "Open bar load helper", "aria-label": "Open bar load helper for load", children: "\u{1F3CB}\uFE0F" })
    ] })
  ] });
}
function PaceCol({ id, val }) {
  return /* @__PURE__ */ u3("div", { children: [
    /* @__PURE__ */ u3("label", { children: "Pace (mm:ss/mi)" }),
    /* @__PURE__ */ u3("input", { type: "text", class: "input-sm input-mmss", id, value: val, placeholder: "8:42", inputmode: "numeric", autocomplete: "off", spellcheck: false, "aria-label": "Pace per mile" })
  ] });
}
function RunExtra({ distId, hrId }) {
  return /* @__PURE__ */ u3(S, { children: [
    /* @__PURE__ */ u3("div", { class: "run-extra-col", children: [
      /* @__PURE__ */ u3("label", { children: "Distance (mi)" }),
      /* @__PURE__ */ u3("input", { type: "number", class: "input-sm", id: distId, min: "0", step: "0.01", inputmode: "decimal", placeholder: "3.0", "aria-label": "Distance in miles" })
    ] }),
    /* @__PURE__ */ u3("div", { class: "run-extra-col", children: [
      /* @__PURE__ */ u3("label", { children: "Avg HR" }),
      /* @__PURE__ */ u3("input", { type: "number", class: "input-sm", id: hrId, min: "0", step: "1", inputmode: "numeric", placeholder: "bpm", "aria-label": "Average heart rate" })
    ] })
  ] });
}
function OutcomeSelect({ id }) {
  return /* @__PURE__ */ u3("div", { children: [
    /* @__PURE__ */ u3("label", { children: "Outcome" }),
    /* @__PURE__ */ u3("select", { id, class: "input-sm", children: [
      /* @__PURE__ */ u3("option", { value: "ok", children: "Completed" }),
      /* @__PURE__ */ u3("option", { value: "fail", children: "Failed rep target" }),
      /* @__PURE__ */ u3("option", { value: "time", children: "Time-capped" })
    ] })
  ] });
}
function ExerciseCard(p3) {
  const { i: i4, unit } = p3;
  const a3 = p3.actions;
  return /* @__PURE__ */ u3("div", { class: "ex-card" + (p3.done ? " ex-done" : ""), id: "exc-" + i4, "data-eid": p3.eid, children: [
    /* @__PURE__ */ u3("div", { class: "ex-top ex-top-row", children: [
      /* @__PURE__ */ u3("div", { class: "ex-check", children: p3.done ? "\u2713" : "" }),
      /* @__PURE__ */ u3("div", { class: "ex-num", children: p3.num }),
      /* @__PURE__ */ u3("div", { class: "ex-info", children: [
        /* @__PURE__ */ u3("div", { class: "ex-name-lg", children: p3.exNm }),
        /* @__PURE__ */ u3("div", { class: "ex-rx-lg", dangerouslySetInnerHTML: { __html: p3.rxText } }),
        /* @__PURE__ */ u3(Html2, { html: p3.plateMathHtml }),
        p3.lastLine ? /* @__PURE__ */ u3("div", { class: "ex-last-inline", style: "font-size:11px;color:var(--ice);margin-top:2px", children: p3.lastLine }) : null,
        /* @__PURE__ */ u3(Html2, { html: p3.ghostHtml }),
        /* @__PURE__ */ u3("div", { class: "ex-reason", children: p3.reason }),
        /* @__PURE__ */ u3(Html2, { html: p3.cueRowHtml })
      ] }),
      /* @__PURE__ */ u3("div", { class: "ex-actions ex-actions-stack", children: [
        /* @__PURE__ */ u3("div", { class: "ex-actions-primary", children: [
          /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-sm btn-secondary-solid ex-rest", "data-i": i4, title: `Rest timer (${p3.restTitle})`, onClick: (e3) => a3.rest(e3.currentTarget), children: [
            "Rest \xB7 ",
            p3.restHuman
          ] }),
          /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-sm btn-cta ex-toggle", "data-i": i4, onClick: (e3) => a3.toggleBody(e3.currentTarget), children: "Details & video" })
        ] }),
        /* @__PURE__ */ u3("div", { class: "ex-actions-secondary", children: [
          /* @__PURE__ */ u3("button", { type: "button", class: "ex-link-btn ex-skip", "data-eid": p3.eid, title: "Remove from today's checklist", onClick: (e3) => a3.skip(e3.currentTarget), children: "Skip" }),
          /* @__PURE__ */ u3("span", { class: "ex-actions-sep", "aria-hidden": "true", children: "\xB7" }),
          /* @__PURE__ */ u3("button", { type: "button", class: "ex-link-btn ex-swap", "data-orig": p3.originalEid, title: "Replace with a similar movement", children: "Swap" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ u3("div", { class: "ex-body", id: "exb-" + i4, children: [
      /* @__PURE__ */ u3("div", { class: "ex-video", children: [
        /* @__PURE__ */ u3(Html2, { html: p3.mainVideoHtml }),
        /* @__PURE__ */ u3(Html2, { html: p3.quickVideoHtml })
      ] }),
      /* @__PURE__ */ u3(Html2, { html: p3.howBlockHtml }),
      /* @__PURE__ */ u3("div", { class: "fig-wrap", children: [
        /* @__PURE__ */ u3("div", { class: "fig-title", children: "Muscle emphasis" }),
        /* @__PURE__ */ u3(Html2, { html: p3.anatomyHtml }),
        /* @__PURE__ */ u3("div", { class: "fig-legend", children: [
          /* @__PURE__ */ u3("span", { children: [
            /* @__PURE__ */ u3("span", { class: "dot", style: "background:#00e676;opacity:1" }),
            "Primary"
          ] }),
          /* @__PURE__ */ u3("span", { children: [
            /* @__PURE__ */ u3("span", { class: "dot", style: "background:#00e676;opacity:.72" }),
            "Secondary"
          ] }),
          /* @__PURE__ */ u3("span", { children: [
            /* @__PURE__ */ u3("span", { class: "dot", style: "background:#00e676;opacity:.45" }),
            "Tertiary"
          ] }),
          /* @__PURE__ */ u3("span", { children: [
            /* @__PURE__ */ u3("span", { class: "dot", style: "background:#ff6b35;opacity:.65" }),
            "Burn"
          ] })
        ] })
      ] }),
      p3.benchmark ? /* @__PURE__ */ u3("div", { class: "ex-benchmark", children: [
        /* @__PURE__ */ u3("p", { class: "ex-benchmark-note", children: "Complete the test, then log your result to recalculate your pace zones." }),
        /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-cta btn-block ex-bench-log", "data-kind": p3.benchmark, onClick: () => a3.benchmarkLog(p3.benchmark), children: "\u{1F4C8} Log result & set my pace zones" })
      ] }) : /* @__PURE__ */ u3(S, { children: [
        /* @__PURE__ */ u3("div", { class: "feel-chips", children: [
          /* @__PURE__ */ u3("span", { children: p3.feelLead }),
          /* @__PURE__ */ u3("button", { type: "button", class: "feel-chip", "data-feel": "easy", "data-i": i4, onClick: (e3) => a3.feelClick(e3.currentTarget), children: "Too easy (RPE < 7)" }),
          /* @__PURE__ */ u3("button", { type: "button", class: "feel-chip on", "data-feel": "ok", "data-i": i4, onClick: (e3) => a3.feelClick(e3.currentTarget), children: "Just right (RPE 7-8)" }),
          /* @__PURE__ */ u3("button", { type: "button", class: "feel-chip", "data-feel": "hard", "data-i": i4, onClick: (e3) => a3.feelClick(e3.currentTarget), children: "Too hard (RPE 9+)" })
        ] }),
        /* @__PURE__ */ u3(Html2, { html: p3.runRpeSelectHtml }),
        /* @__PURE__ */ u3("div", { class: "ex-note-wrap", children: [
          /* @__PURE__ */ u3("label", { class: "ex-note-label", children: [
            "My notes for ",
            p3.exNm
          ] }),
          /* @__PURE__ */ u3("textarea", { class: "ex-note-input", "data-eid": p3.eid, placeholder: "Cues, grip width, stance notes\u2026", rows: 2, maxlength: 500, value: p3.savedNote, onInput: (e3) => a3.noteInput(e3.currentTarget) }),
          p3.savedNote ? /* @__PURE__ */ u3("span", { class: "ex-note-saved", children: "Saved" }) : null
        ] }),
        /* @__PURE__ */ u3("div", { class: "quick-log-row", children: [
          /* @__PURE__ */ u3("span", { class: "quick-set-indicator", id: "tq-set-lbl" + i4, style: "font-size:11px;color:var(--text3);align-self:center", children: [
            "Set ",
            p3.activeSet,
            " of ",
            p3.sets
          ] }),
          /* @__PURE__ */ u3(Stepper2, { id: "tq-r" + i4, value: p3.reps, delta: 1, min: 1, repLab: p3.repLab, onStep: a3.step }),
          p3.runEx ? /* @__PURE__ */ u3(PaceCol, { id: "tq-w" + i4, val: p3.quickWVal }) : /* @__PURE__ */ u3(LoadCol, { id: "tq-w" + i4, val: p3.quickWVal, wStep: p3.wStep, unit, i: i4, onStep: a3.step }),
          p3.runEx ? /* @__PURE__ */ u3(RunExtra, { distId: "tq-dist" + i4, hrId: "tq-hr" + i4 }) : null,
          /* @__PURE__ */ u3(OutcomeSelect, { id: "tq-o" + i4 }),
          p3.runEx && p3.hasShoe ? /* @__PURE__ */ u3("div", { id: "shoe-pick-" + i4, children: /* @__PURE__ */ u3(Html2, { html: p3.shoeHtml }) }) : null,
          /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-cta btn-block q-save", "data-i": i4, onClick: (e3) => a3.logSet(e3.currentTarget), children: "Complete set & start rest" })
        ] }),
        /* @__PURE__ */ u3("details", { class: "ex-logall-details", style: "margin-top:6px", children: [
          /* @__PURE__ */ u3("summary", { style: "font-size:11px;color:var(--text3);cursor:pointer", children: "Log all sets at once" }),
          /* @__PURE__ */ u3("div", { class: "ex-log-grid", style: "margin-top:8px", children: [
            /* @__PURE__ */ u3(Stepper2, { id: "t-s" + i4, value: p3.sets, delta: 1, min: 1, label: "Sets", onStep: a3.step }),
            /* @__PURE__ */ u3(Stepper2, { id: "t-r" + i4, value: p3.reps, delta: 1, min: 1, repLab: p3.repLab, onStep: a3.step }),
            p3.runEx ? /* @__PURE__ */ u3(PaceCol, { id: "t-w" + i4, val: p3.gridWVal }) : /* @__PURE__ */ u3(LoadCol, { id: "t-w" + i4, val: p3.gridWVal, wStep: p3.wStep, unit, i: i4, onStep: a3.step }),
            p3.runEx ? /* @__PURE__ */ u3(RunExtra, { distId: "t-dist" + i4, hrId: "t-hr" + i4 }) : null,
            /* @__PURE__ */ u3(OutcomeSelect, { id: "t-o" + i4 }),
            /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-sm btn-secondary-solid ex-copyprev", "data-i": i4, onClick: (e3) => a3.copyPrev(e3.currentTarget), children: "Copy previous set" }),
            /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-cta btn-sm ex-save", "data-i": i4, onClick: (e3) => a3.saveAll(e3.currentTarget), children: "Save all" })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ u3("div", { id: "expdf-" + i4, class: "ex-pdf-area" })
    ] })
  ] });
}
function mountExerciseCard(container, props) {
  R(/* @__PURE__ */ u3(ExerciseCard, { ...props }), container);
}

// src/ui/session-cards.tsx
function ReadinessCard({ readiness, onSelect }) {
  const Btn = ({ v: v3, label, on }) => /* @__PURE__ */ u3("button", { type: "button", class: "sp-feel readiness-btn" + (on ? " on" : ""), "data-ready": v3, onClick: () => onSelect(v3), children: label });
  return /* @__PURE__ */ u3("div", { class: "card section readiness-card", children: [
    /* @__PURE__ */ u3("div", { style: "font-size:13px;font-weight:600;margin-bottom:6px", children: "How are you feeling?" }),
    /* @__PURE__ */ u3("div", { class: "readiness-row", children: [
      /* @__PURE__ */ u3(Btn, { v: "strong", label: "Strong", on: readiness === "strong" }),
      /* @__PURE__ */ u3(Btn, { v: "normal", label: "Normal", on: readiness === "normal" || !readiness }),
      /* @__PURE__ */ u3(Btn, { v: "fatigued", label: "Fatigued", on: readiness === "fatigued" })
    ] }),
    readiness === "fatigued" ? /* @__PURE__ */ u3("p", { style: "font-size:11px;color:var(--gold);margin-top:8px;line-height:1.45", children: "Loads eased ~5% for this session only \u2014 your program stays intact." }) : readiness === "strong" ? /* @__PURE__ */ u3("p", { style: "font-size:11px;color:var(--mint);margin-top:8px;line-height:1.45", children: "Targets nudged up ~3% \u2014 push it today." }) : null
  ] });
}
function mountReadinessCard(container, props) {
  R(/* @__PURE__ */ u3(ReadinessCard, { ...props }), container);
}
function SessionFeelCard({ sf, savedLbl, finalized, dayIso, onFeel, onClear }) {
  const FBtn = ({ v: v3, label }) => /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-sm " + (sf === v3 ? "btn-fire" : "btn-secondary-solid"), "data-sfeel": v3, onClick: () => onFeel(v3), children: label });
  return /* @__PURE__ */ u3("div", { class: "card section", id: "session-after-card", children: [
    /* @__PURE__ */ u3("div", { style: "font-size:13px;font-weight:600;margin-bottom:4px", children: "Rate intensity" }),
    /* @__PURE__ */ u3("p", { style: "font-size:11px;color:var(--text3);margin-bottom:10px;line-height:1.45", children: [
      "Rough session RPE \u2014 pairs with ",
      /* @__PURE__ */ u3("b", { style: "color:var(--text)", children: "Complete session" }),
      " below so tomorrow's targets stay honest."
    ] }),
    sf ? /* @__PURE__ */ u3("div", { style: "font-size:12px;color:var(--mint);margin-bottom:6px", children: [
      "Saved: ",
      /* @__PURE__ */ u3("b", { children: savedLbl })
    ] }) : null,
    /* @__PURE__ */ u3("div", { class: "row", style: "flex-wrap:wrap;gap:8px", children: [
      /* @__PURE__ */ u3(FBtn, { v: "easy", label: "Light \xB7 ~RPE 6" }),
      /* @__PURE__ */ u3(FBtn, { v: "ok", label: "Solid \xB7 ~RPE 7\u20138" }),
      /* @__PURE__ */ u3(FBtn, { v: "hard", label: "Hard \xB7 ~RPE 9+" }),
      sf ? /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-sm btn-ghost", id: "sfeel-clear", onClick: () => onClear(), children: "Clear" }) : null
    ] }),
    finalized ? /* @__PURE__ */ u3("p", { style: "font-size:11px;color:var(--mint);margin-top:10px;margin-bottom:0", children: [
      "Adaptation applied for ",
      dayIso,
      "."
    ] }) : /* @__PURE__ */ u3("p", { style: "font-size:11px;color:var(--text3);margin-top:10px;margin-bottom:0", children: "When you're done lifting, tap Complete session in the bar below." })
  ] });
}
function mountSessionFeelCard(container, props) {
  R(/* @__PURE__ */ u3(SessionFeelCard, { ...props }), container);
}
function WarmupChecklist({ mode, items, text, onToggle }) {
  if (mode === "text") {
    return /* @__PURE__ */ u3("div", { class: "card section", style: "border-left:3px solid var(--ice)", children: [
      /* @__PURE__ */ u3("div", { style: "font-size:11px;font-weight:700;color:var(--ice);margin-bottom:4px", children: "Warm-up" }),
      /* @__PURE__ */ u3("div", { style: "font-size:12px;color:var(--text2)", children: text })
    ] });
  }
  return /* @__PURE__ */ u3("div", { class: "card section wu-card", style: "border-left:3px solid var(--ice)", children: [
    /* @__PURE__ */ u3("div", { style: "font-size:11px;font-weight:700;color:var(--ice);margin-bottom:8px", children: "Warm-up checklist" }),
    /* @__PURE__ */ u3("ul", { class: "wu-list", children: items.map((it) => /* @__PURE__ */ u3("li", { class: "wu-item", children: /* @__PURE__ */ u3("label", { class: "wu-label", children: [
      /* @__PURE__ */ u3("input", { type: "checkbox", class: "wu-step-cb", "data-wu-idx": it.idx, checked: it.checked, onChange: (e3) => onToggle(it.idx, e3.target.checked) }),
      /* @__PURE__ */ u3("span", { class: "wu-text", children: it.line })
    ] }) }, it.idx)) })
  ] });
}
function mountWarmupChecklist(container, props) {
  R(/* @__PURE__ */ u3(WarmupChecklist, { ...props }), container);
}

// src/ui/workout-tools.tsx
function WorkoutTools({ eqHome, qmOn, actions: a3 }) {
  return /* @__PURE__ */ u3("details", { class: "train-tools section", children: [
    /* @__PURE__ */ u3("summary", { class: "train-tools-summary", children: "Workout tools" }),
    /* @__PURE__ */ u3("div", { class: "train-tools-body", children: [
      /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-secondary-solid" + (eqHome ? " btn-fire" : ""), id: "train-eq-toggle", onClick: () => a3.eqToggle(), children: eqHome ? "Equipment: Home" : "Equipment: Gym" }),
      /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-secondary-solid" + (qmOn ? " btn-fire" : ""), id: "train-quick", onClick: () => a3.quickToggle(), children: qmOn ? "15-min mode on" : "Minimum session (~15 min)" }),
      /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-ghost", id: "train-open-plates", onClick: () => a3.openPlates(), children: "Plate helper" }),
      /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-ghost", id: "train-open-health", onClick: () => a3.openHealth(), children: "Health metrics" }),
      /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-ghost", id: "train-open-ease", onClick: () => a3.openEase(), children: "Ease load\u2026" }),
      /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-ghost btn-sm", id: "train-adjust-schedule", title: "Re-open choices for missed sessions", children: "Adjust schedule" }),
      /* @__PURE__ */ u3("div", { class: "caffeine-timer-row", children: [
        /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-secondary-solid btn-sm", id: "caffeine-start", onClick: (e3) => a3.caffeineToggle(e3.currentTarget), children: "\u2615 Pre-workout (45 min)" }),
        /* @__PURE__ */ u3("span", { id: "caffeine-time", class: "caffeine-time-label" })
      ] })
    ] })
  ] });
}
function mountWorkoutToolsCard(container, props) {
  R(/* @__PURE__ */ u3(WorkoutTools, { ...props }), container);
}

// src/ui/focus-shell.tsx
var BLOCK_SEL = "button,a,input,select,textarea,label,iframe,.ex-log-grid,.quick-log-row,.feel-chips";
function FocusShell(p3) {
  const a3 = p3.actions;
  const n2 = p3.n, idx = p3.idx, tx = -(idx * 100) / n2;
  const sx = A2(null);
  return /* @__PURE__ */ u3("div", { id: "p-today", class: "train-focus-mode train-session-active", children: [
    p3.showClearDate ? /* @__PURE__ */ u3("div", { class: "session-banner", role: "status", children: [
      /* @__PURE__ */ u3("span", { children: [
        "Viewing ",
        /* @__PURE__ */ u3("b", { style: "color:var(--text)", children: p3.trainSessionDate }),
        " \u2014 not today on the calendar."
      ] }),
      " ",
      /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-sm btn-secondary-solid", id: "train-clear-date", children: "Back to today" })
    ] }) : null,
    p3.showCatchBanner ? /* @__PURE__ */ u3("div", { class: "session-banner", role: "status", children: "Catch-up session loaded \u2014 this is the workout that moved from a missed day. Log when done; the queue clears after you train." }) : null,
    /* @__PURE__ */ u3("div", { class: "focus-session-bar", children: [
      /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-ghost btn-sm", id: "focus-exit", onClick: () => a3.exit(), children: "\u2190 Full session" }),
      /* @__PURE__ */ u3("span", { class: "focus-session-title", children: "Focused workout" }),
      /* @__PURE__ */ u3("div", { class: "focus-session-dots-wrap", "aria-label": "Exercise pagination", role: "status", children: /* @__PURE__ */ u3("div", { class: "focus-session-dots", children: Array.from({ length: n2 }, (_3, i4) => /* @__PURE__ */ u3("span", { class: i4 === idx ? "on" : "", title: `Exercise ${i4 + 1} of ${n2}` }, i4)) }) })
    ] }),
    /* @__PURE__ */ u3("div", { class: "hero-title", style: "font-size:17px;margin-bottom:2px", children: p3.day }),
    /* @__PURE__ */ u3("div", { class: "breadcrumb", style: "font-size:12px;margin-bottom:8px", children: p3.breadcrumb }),
    /* @__PURE__ */ u3(
      "div",
      {
        class: "focus-session-viewport",
        onPointerDown: (e3) => {
          if (!e3.isPrimary) return;
          const t3 = e3.target;
          if (t3.closest && t3.closest(BLOCK_SEL)) return;
          sx.current = e3.clientX;
        },
        onPointerUp: (e3) => {
          if (!e3.isPrimary || sx.current === null) return;
          const d3 = e3.clientX - sx.current;
          sx.current = null;
          if (Math.abs(d3) < 50) return;
          if (d3 < 0) a3.next();
          else a3.prev();
        },
        onPointerCancel: () => {
          sx.current = null;
        },
        children: /* @__PURE__ */ u3("div", { class: "focus-session-track", style: `width:${n2 * 100}%;transform:translateX(${tx}%)`, children: Array.from({ length: n2 }, (_3, i4) => /* @__PURE__ */ u3("div", { class: "focus-session-slide", style: `width:${100 / n2}%;flex-shrink:0`, children: /* @__PURE__ */ u3("div", { class: "exercise-card-host", "data-card-i": i4 }) }, i4)) })
      }
    ),
    /* @__PURE__ */ u3("div", { class: "focus-nav-row", children: [
      idx > 0 ? /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-secondary-solid btn-sm", id: "focus-prev", "aria-label": "Previous exercise", onClick: () => a3.prev(), children: "\u2039 Previous" }) : null,
      idx < n2 - 1 ? /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-ghost btn-sm", id: "focus-next-skip", "aria-label": "Next exercise", onClick: () => a3.next(), children: "Next \u203A" }) : null
    ] }),
    /* @__PURE__ */ u3("p", { class: "focus-hint", children: [
      "Use ",
      /* @__PURE__ */ u3("b", { style: "color:var(--text)", children: "\u2039 \u203A" }),
      " to change lifts. Tap ",
      /* @__PURE__ */ u3("b", { style: "color:var(--text)", children: "Save all" }),
      " to log this exercise."
    ] }),
    /* @__PURE__ */ u3("div", { class: "train-session-footer", children: /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-mint btn-block session-finalize-sync", children: p3.finalized ? "Session complete" : "Complete session" }) }),
    /* @__PURE__ */ u3("div", { style: "display:contents", dangerouslySetInnerHTML: { __html: p3.overlayHtml } })
  ] });
}
function mountFocusShell(container, props) {
  R(/* @__PURE__ */ u3(FocusShell, { ...props }), container);
}

// src/ui/session-record.tsx
var isCardio = (ex) => ex.isRun || ex.timeOnly;
var repWord = (ex) => isCardio(ex) ? "Minutes" : ex.repUnit === "sec" || ex.repUnit === "sec/side" ? "Seconds" : "Reps";
var setText = (ex, s3, u4) => {
  if (isCardio(ex)) {
    const mi = Number(s3.miles) || 0;
    return [mi ? `${u4.milesToInput(mi)} ${u4.dist}` : "", clockText(s3.reps * 60), mi && ex.isRun ? `${clockText(s3.reps * 60 / u4.milesToInput(mi))}/${u4.dist}` : ""].filter(Boolean).join(" \xB7 ");
  }
  const n2 = repWord(ex) === "Seconds" ? `${s3.reps} sec` : `${s3.reps} rep${s3.reps === 1 ? "" : "s"}`;
  return s3.weightLb > 0 ? `${u4.toInput(s3.weightLb)} ${u4.mass} \xD7 ${s3.reps}` : n2;
};
function SetForm(p3) {
  const { ex, units: u4 } = p3, cardio = isCardio(ex);
  const [reps, setReps] = d2(cardio ? clockText(p3.start.reps * 60) : String(p3.start.reps || ""));
  const [load, setLoad] = d2(p3.start.weightLb > 0 && !ex.isRun ? String(u4.toInput(p3.start.weightLb)) : "");
  const [dist, setDist] = d2(p3.start.miles ? String(u4.milesToInput(p3.start.miles)) : "");
  const [feel, setFeel] = d2(p3.start.outcome || "ok");
  const [note, setNote] = d2(p3.start.note || "");
  const [err, setErr] = d2(""), [busy, setBusy] = d2(false);
  const val = (e3) => e3.target.value;
  const save = async () => {
    const r3 = cardio ? parseClock(reps) / 60 : Number(reps), mi = ex.isRun ? u4.milesFromInput(Number(dist) || 0) : 0;
    if (!(r3 > 0)) {
      setErr(cardio ? "Enter a time, like 25:00." : `Enter ${repWord(ex).toLowerCase()}.`);
      return;
    }
    if (ex.isRun && !(mi > 0)) {
      setErr("Enter the distance.");
      return;
    }
    setBusy(true);
    const ok = await p3.onSave({ reps: r3, weightLb: ex.isRun ? Math.round(r3 * 60 / mi) : u4.fromInput(Number(load) || 0), miles: ex.isRun ? mi : void 0, outcome: feel, note });
    setBusy(false);
    if (!ok) setErr("That didn't save. Try again.");
  };
  return /* @__PURE__ */ u3("div", { class: "rec-form", children: [
    /* @__PURE__ */ u3("div", { class: "rec-fields", children: [
      ex.isRun ? /* @__PURE__ */ u3("label", { class: "k-field", children: [
        "Distance (",
        u4.dist,
        ")",
        /* @__PURE__ */ u3("input", { type: "text", inputMode: "decimal", value: dist, onInput: (e3) => setDist(val(e3)) })
      ] }) : null,
      !cardio ? /* @__PURE__ */ u3("label", { class: "k-field", children: [
        "Load (",
        u4.mass,
        ")",
        /* @__PURE__ */ u3("input", { type: "text", inputMode: "decimal", placeholder: "0", value: load, onInput: (e3) => setLoad(val(e3)) })
      ] }) : null,
      /* @__PURE__ */ u3("label", { class: "k-field", children: [
        cardio ? "Time" : repWord(ex),
        /* @__PURE__ */ u3("input", { type: "text", inputMode: cardio ? "text" : "numeric", value: reps, onInput: (e3) => setReps(val(e3)) })
      ] })
    ] }),
    /* @__PURE__ */ u3(FeelRow, { value: feel, coached: p3.coached, onPick: setFeel, question: "How was it?" }),
    /* @__PURE__ */ u3("label", { class: "k-field", children: [
      "Note",
      /* @__PURE__ */ u3("input", { type: "text", value: note, placeholder: "Optional", onInput: (e3) => setNote(val(e3)) })
    ] }),
    err ? /* @__PURE__ */ u3("p", { class: "k-err", role: "alert", children: err }) : null,
    /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-main", disabled: busy, onClick: save, children: busy ? "Saving\u2026" : p3.isNew ? "Add set" : "Save change" }),
    /* @__PURE__ */ u3("div", { class: "k-row", children: [
      p3.onRemove ? /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-danger", onClick: p3.onRemove, children: "Delete set" }) : null,
      /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", onClick: p3.onCancel, children: "Cancel" })
    ] })
  ] });
}
function setNumbers(rows, k3) {
  const from = rows.slice(0, k3).reduce((t3, r3) => t3 + (r3.count || 1), 1), n2 = rows[k3].count || 1;
  return n2 > 1 ? `${from}\u2013${from + n2 - 1}` : String(from);
}
function SessionRecord(p3) {
  const [open, setOpen] = d2(p3.startOpen || "");
  const done = () => {
    setOpen("");
    if (p3.onChange) p3.onChange();
  };
  return /* @__PURE__ */ u3("div", { class: "rec-list", children: p3.exercises.map((ex, i4) => {
    const n2 = ex.logged.reduce((t3, s3) => t3 + (s3.count || 1), 0), last = ex.logged[ex.logged.length - 1];
    return /* @__PURE__ */ u3("section", { class: "rec-ex", children: [
      /* @__PURE__ */ u3("div", { class: "rec-ex-head", children: [
        /* @__PURE__ */ u3("div", { children: [
          /* @__PURE__ */ u3("h3", { children: ex.name }),
          /* @__PURE__ */ u3("p", { children: [
            ex.logged.length === 0 ? ex.skipped ? "Skipped" : "Not done yet" : isCardio(ex) ? "Done" : `${n2} of ${Math.max(ex.sets, n2)} sets`,
            p3.coached ? "" : ` \xB7 plan ${ex.rx}`
          ] })
        ] }),
        p3.onJump ? /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-sm", onClick: () => p3.onJump(i4), "aria-label": `Go to ${ex.name}`, children: "Go to" }) : null
      ] }),
      ex.logged.map((s3, k3) => open === s3.id && s3.id ? /* @__PURE__ */ u3(
        SetForm,
        {
          ex,
          start: s3,
          units: p3.units,
          coached: p3.coached,
          isNew: false,
          onCancel: () => setOpen(""),
          onSave: async (v3) => {
            const ok = await p3.actions.edit(ex, s3.id, v3);
            if (ok) done();
            return ok;
          },
          onRemove: async () => {
            if (await p3.actions.remove(ex, s3.id)) done();
          }
        },
        s3.id
      ) : /* @__PURE__ */ u3("button", { type: "button", class: "rec-set", onClick: () => setOpen(s3.id), "aria-label": `Edit ${ex.name}, set ${k3 + 1}: ${setText(ex, s3, p3.units)}`, children: [
        /* @__PURE__ */ u3("span", { class: "rec-n", children: isCardio(ex) ? "\u2713" : setNumbers(ex.logged, k3) }),
        /* @__PURE__ */ u3("span", { class: "rec-v", children: [
          setText(ex, s3, p3.units),
          s3.note ? /* @__PURE__ */ u3("small", { children: s3.note }) : null
        ] }),
        /* @__PURE__ */ u3("span", { class: "rec-f", children: feelLabel(s3.outcome, p3.coached) }),
        /* @__PURE__ */ u3("span", { class: "rec-e", children: "Edit" })
      ] }, s3.id || k3)),
      open === `new:${i4}` ? /* @__PURE__ */ u3(
        SetForm,
        {
          ex,
          units: p3.units,
          coached: p3.coached,
          isNew: true,
          onCancel: () => setOpen(""),
          start: last ? { ...last, id: "", note: "" } : { id: "", reps: ex.reps, weightLb: ex.weightLb },
          onSave: async (v3) => {
            const ok = await p3.actions.add(ex, v3);
            if (ok) done();
            return ok;
          }
        }
      ) : isCardio(ex) && ex.logged.length ? null : /* @__PURE__ */ u3("button", { type: "button", class: "rec-add", onClick: () => setOpen(`new:${i4}`), children: isCardio(ex) ? "+ Enter it" : "+ Add a set" })
    ] }, ex.eid + i4);
  }) });
}
function RecordSheet(p3) {
  const [exs, setExs] = d2(p3.load), [moving, setMoving] = d2(false), [to, setTo] = d2(p3.dateIso), [confirm, setConfirm] = d2(false);
  return /* @__PURE__ */ u3(Sheet, { title: p3.title, onClose: p3.actions.close, full: true, children: [
    /* @__PURE__ */ u3("p", { class: "k-sub", children: p3.sub }),
    (p3.watch || []).map((w3) => /* @__PURE__ */ u3("p", { class: "hi-line", children: [
      /* @__PURE__ */ u3("b", { children: "Watch" }),
      " ",
      w3
    ] }, w3)),
    p3.onAddHealth ? /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", onClick: p3.onAddHealth, children: "Add from Apple Health" }) : null,
    /* @__PURE__ */ u3(SessionRecord, { exercises: exs, units: p3.units, coached: p3.coached, actions: p3.actions, onChange: () => setExs(p3.load()) }),
    p3.canMove ? /* @__PURE__ */ u3("div", { class: "rec-day", children: [
      moving ? /* @__PURE__ */ u3("div", { class: "k-row", children: [
        /* @__PURE__ */ u3("label", { class: "k-field", children: [
          "Move to",
          /* @__PURE__ */ u3("input", { type: "date", value: to, max: p3.maxDate, onInput: (e3) => setTo(e3.target.value) })
        ] }),
        /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", disabled: !to || to === p3.dateIso || to > p3.maxDate, onClick: async () => {
          if (await p3.actions.moveDay(to)) p3.actions.close();
        }, children: "Move" })
      ] }) : /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", onClick: () => setMoving(true), children: "Wrong day? Move it" }),
      confirm ? /* @__PURE__ */ u3("div", { class: "k-row", children: [
        /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-danger", onClick: async () => {
          if (await p3.actions.deleteDay()) p3.actions.close();
        }, children: "Yes, delete this workout" }),
        /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", onClick: () => setConfirm(false), children: "Keep it" })
      ] }) : /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-danger", onClick: () => setConfirm(true), children: "Delete this workout" })
    ] }) : null
  ] });
}
function mountRecordSheet(c3, p3) {
  R(/* @__PURE__ */ u3(RecordSheet, { ...p3 }), c3);
}

// src/core/strength.ts
function epley(w3, r3) {
  return r3 <= 0 || w3 <= 0 ? 0 : w3 * (1 + r3 / 30);
}

// src/core/partner.ts
var VIBE_SCHEMES = {
  strength: { sets: 5, reps: 3, intensityPct: 85 },
  hypertrophy: { sets: 4, reps: 8, intensityPct: 70 },
  pump: { sets: 3, reps: 12, intensityPct: 60 }
};
var PARTNER_COMPOUNDS = [
  { eid: "squat", name: "Back Squat", tags: ["legs", "quads", "glutes", "posterior", "strength"], equipment: "barbell", increment: 5 },
  { eid: "frontsquat", name: "Front Squat", tags: ["legs", "quads", "core", "strength"], equipment: "barbell", increment: 5 },
  { eid: "bench", name: "Bench Press", tags: ["push", "chest", "upper", "strength"], equipment: "barbell", increment: 5 },
  { eid: "incline", name: "Incline Bench", tags: ["push", "chest", "shoulders", "upper"], equipment: "barbell", increment: 5 },
  { eid: "deadlift", name: "Deadlift", tags: ["hinge", "posterior", "glutes", "back", "strength"], equipment: "barbell", increment: 5 },
  { eid: "rdl", name: "Romanian Deadlift", tags: ["hinge", "posterior", "glutes", "hamstrings"], equipment: "barbell", increment: 5 },
  { eid: "hipthrust", name: "Hip Thrust", tags: ["glutes", "posterior", "legs"], equipment: "barbell", increment: 5 },
  { eid: "ohp", name: "Overhead Press", tags: ["push", "shoulders", "upper", "strength"], equipment: "barbell", increment: 5 },
  { eid: "row", name: "Barbell Row", tags: ["pull", "back", "upper", "posterior"], equipment: "barbell", increment: 5 },
  { eid: "pullup", name: "Pull-up", tags: ["pull", "back", "upper"], equipment: "bodyweight", increment: 0 },
  { eid: "lunge", name: "Walking Lunge", tags: ["legs", "quads", "glutes"], equipment: "dumbbell", increment: 5 },
  { eid: "legpress", name: "Leg Press", tags: ["legs", "quads", "glutes"], equipment: "machine", increment: 10 }
];
function roundToIncrement(load, increment) {
  if (!(increment > 0)) return Math.max(0, Math.round(load));
  return Math.max(0, Math.round(load / increment) * increment);
}
function scaleLoad(max, intensityPct, increment = 5) {
  if (!(max > 0) || !(intensityPct > 0)) return 0;
  return roundToIncrement(max * intensityPct / 100, increment);
}
function calibrationToMax(weight, reps) {
  return Math.round(epley(weight, reps));
}
var BW_MULT = {
  squat: 1.4,
  frontsquat: 1.1,
  bench: 1,
  incline: 0.85,
  deadlift: 1.75,
  rdl: 1.4,
  hipthrust: 1.6,
  ohp: 0.6,
  row: 0.9,
  lunge: 0.5,
  legpress: 2.2,
  pullup: 0
};
var EXP_FACTOR = { beginner: 0.65, intermediate: 1, advanced: 1.3 };
function estimateMaxFromBodyweight(eid, bodyweightLb, experience = "intermediate") {
  const m3 = BW_MULT[eid];
  if (m3 == null || !(bodyweightLb > 0)) return 0;
  const f4 = EXP_FACTOR[experience] ?? 1;
  return Math.round(bodyweightLb * m3 * f4 / 5) * 5;
}
function resolveMax(user, eid) {
  const logged = Number(user.maxes?.[eid]) || 0;
  if (logged > 0) return { value: logged, source: "logged" };
  const est = user.bodyweightLb ? estimateMaxFromBodyweight(eid, user.bodyweightLb, user.experience) : 0;
  if (est > 0) return { value: est, source: "estimated" };
  return { value: 0, source: "none" };
}
function fitScore(user, c3) {
  const focus = new Set(user.focus || []);
  let s3 = 0;
  for (const t3 of c3.tags) if (focus.has(t3)) s3++;
  return s3;
}
function canPerform(user, c3) {
  if ((user.blockedEids || []).includes(c3.eid)) return false;
  if (c3.equipment !== "bodyweight" && !(user.equipment || []).includes(c3.equipment)) return false;
  return true;
}
function suggestSharedLifts(users, catalog = PARTNER_COMPOUNDS, opts = {}) {
  const max = opts.max ?? 3;
  const out = [];
  for (const c3 of catalog) {
    if (!users.length || !users.every((u4) => canPerform(u4, c3))) continue;
    const fits = users.map((u4) => fitScore(u4, c3));
    const minFit = Math.min(...fits);
    const sumFit = fits.reduce((a3, b2) => a3 + b2, 0);
    const continuity = users.filter((u4) => (u4.todayEids || []).includes(c3.eid)).length;
    const jointScore = minFit * 100 + sumFit * 10 + continuity;
    if (jointScore <= 0) continue;
    const reason = continuity ? "In a program today, fits everyone" : minFit > 0 ? "Fits everyone's goals" : "Shared compound";
    out.push({ eid: c3.eid, name: c3.name, jointScore, reason });
  }
  out.sort((a3, b2) => b2.jointScore - a3.jointScore || a3.eid.localeCompare(b2.eid));
  return out.slice(0, Math.max(0, max));
}
function buildSharedLiftPlan(sug, users, scheme, increment = 5) {
  const loads = users.map((u4) => {
    const rm = resolveMax(u4, sug.eid);
    return {
      uid: u4.uid,
      name: u4.name,
      load: scaleLoad(rm.value, scheme.intensityPct, increment),
      maxSource: rm.source,
      needsCalibration: rm.source === "none"
    };
  });
  return { eid: sug.eid, name: sug.name, scheme, loads };
}

// src/core/partner-pairing.ts
function participantFromUser(u4, opts) {
  return {
    uid: u4.uid,
    handle: u4.handle,
    name: u4.name || u4.handle,
    role: opts.role,
    maxes: opts.shareMaxes ? u4.maxes || {} : {},
    maxesShared: !!opts.shareMaxes,
    focus: u4.focus || [],
    equipment: u4.equipment || [],
    dayPlan: u4.dayPlan || [],
    ready: false,
    lastSeen: opts.now ?? Date.now(),
    progress: { sharedDone: 0, splitDone: 0 }
  };
}
function newPartnerSession(host, opts) {
  const now = opts.now ?? Date.now();
  const host0 = participantFromUser(host, { role: "host", shareMaxes: opts.shareMaxes ?? false, now });
  return {
    id: opts.id,
    hostUid: host.uid,
    status: "lobby",
    createdAt: now,
    updatedAt: now,
    vibe: opts.vibe ?? "hypertrophy",
    joinCode: opts.code ?? null,
    participants: { [host.uid]: host0 },
    sharedLifts: [],
    jointLifts: {},
    liveState: { currentLiftIndex: 0, turn: null, restEndsAt: null }
  };
}
function isOnline(p3, now = Date.now(), staleMs = 3e4) {
  return !!p3 && now - p3.lastSeen <= staleMs;
}
var FLOW = {
  lobby: ["proposing", "abandoned"],
  proposing: ["active", "lobby", "abandoned"],
  active: ["split", "abandoned"],
  split: ["complete", "abandoned"],
  complete: [],
  abandoned: []
};
function canTransition(from, to) {
  return to === "abandoned" ? from !== "complete" : (FLOW[from] || []).includes(to);
}
var JOIN_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
var DEFAULT_CODE_TTL_MS = 10 * 60 * 1e3;
function makeJoinCode(len = 6, rand = Math.random) {
  let s3 = "";
  for (let i4 = 0; i4 < len; i4++) s3 += JOIN_CODE_ALPHABET[Math.floor(rand() * JOIN_CODE_ALPHABET.length)];
  return s3;
}
function normalizeJoinCode(input) {
  return String(input || "").toUpperCase().replace(/[\s-]+/g, "");
}
function codeRecord(code, sessionId, hostUid, opts = {}) {
  const now = opts.now ?? Date.now();
  return { code: normalizeJoinCode(code), sessionId, hostUid, expiresAt: now + (opts.ttlMs ?? DEFAULT_CODE_TTL_MS) };
}
function isCodeExpired(rec, now = Date.now()) {
  return !rec || now >= rec.expiresAt;
}

// src/core/partner-session.ts
async function hostCreateSession(be, host, opts = {}) {
  const id = be.newId();
  const code = normalizeJoinCode(opts.code ?? makeJoinCode(opts.codeLen ?? 6));
  const session = newPartnerSession(host, { id, code, vibe: opts.vibe, shareMaxes: opts.shareMaxes, now: be.now() });
  await be.createSession(session);
  await be.putCode(codeRecord(code, id, host.uid, { ttlMs: opts.ttlMs, now: be.now() }));
  return { session, code };
}
async function joinByCode(be, user, codeInput, opts = {}) {
  const code = normalizeJoinCode(codeInput);
  const rec = await be.getCode(code);
  if (!rec) return { ok: false, error: "not-found" };
  if (isCodeExpired(rec, be.now())) return { ok: false, error: "expired" };
  const session = await be.getSession(rec.sessionId);
  if (!session) return { ok: false, error: "gone" };
  if (session.status === "abandoned" || session.status === "complete") return { ok: false, error: "closed" };
  if (!session.participants[user.uid]) {
    const p3 = participantFromUser(user, { role: "guest", shareMaxes: !!opts.shareMaxes, now: be.now() });
    await be.patchSession(rec.sessionId, { participants: { [user.uid]: p3 }, updatedAt: be.now() });
  }
  return { ok: true, session: await be.getSession(rec.sessionId) };
}
async function setReadyRemote(be, id, uid, ready) {
  await be.patchSession(id, { participants: { [uid]: { ready, lastSeen: be.now() } }, updatedAt: be.now() });
}
async function heartbeat(be, id, uid) {
  await be.patchSession(id, { participants: { [uid]: { lastSeen: be.now() } } });
}
async function toggleJointLift(be, id, joint, eid) {
  await be.patchSession(id, { jointLifts: { [eid]: joint }, updatedAt: be.now() });
}
async function publishJointRx(be, id, uid, rx) {
  await be.patchSession(id, { participants: { [uid]: { jointRx: rx } }, updatedAt: be.now() });
}
async function transition(be, id, to) {
  const s3 = await be.getSession(id);
  if (!s3 || !canTransition(s3.status, to)) return false;
  await be.patchSession(id, { status: to, updatedAt: be.now() });
  return true;
}

// src/core/partner-match.ts
function liftKeyForName(name2) {
  const s3 = String(name2 || "").toLowerCase();
  if (s3.includes("bench")) return "bench";
  if (s3.includes("deadlift") || s3.includes("rdl") || s3.includes("romanian")) return "deadlift";
  if (s3.includes("hip thrust") || s3.includes("hipthrust")) return "hipthrust";
  if (s3.includes("overhead") || s3.includes("ohp") || s3.includes("military") || s3.includes("shoulder press")) return "ohp";
  if (s3.includes("pull-up") || s3.includes("pullup") || s3.includes("pull up") || s3.includes("chin-up") || s3.includes("chinup")) return "pullup";
  if (s3.includes("row")) return "row";
  if (s3.includes("squat")) return "squat";
  return s3.trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "lift";
}
function resolveJointRx(lifter, joint) {
  const mine = lifter.dayPlan.find((it) => it.eid === joint.eid);
  const base = { key: joint.key, eid: joint.eid, name: joint.name, unit: lifter.unit };
  if (mine) {
    return { ...base, sets: mine.sets, reps: mine.reps, load: mine.load, source: "programmed" };
  }
  const sch = lifter.scheme;
  const skey = joint.key || liftKeyForName(joint.name);
  const max = lifter.strengthByKey[skey] || 0;
  if (max > 0) {
    const inc = lifter.incrementByKey && lifter.incrementByKey[skey] || 5;
    return { ...base, sets: sch.sets, reps: sch.reps, load: scaleLoad(max, sch.intensityPct, inc), source: "estimated" };
  }
  if ((lifter.bodyweightKeys || []).includes(skey) || (lifter.bodyweightKeys || []).includes(joint.eid)) {
    return { ...base, sets: sch.sets, reps: sch.reps, load: 0, source: "estimated" };
  }
  return { ...base, sets: sch.sets, reps: sch.reps, load: 0, source: "needs-calibration" };
}
function buildJointPlan(lifter, joints) {
  return joints.map((j3) => resolveJointRx(lifter, j3));
}
function jointLiftsFromMap(map) {
  return Object.values(map || {}).filter((j3) => !!j3).sort((a3, b2) => (a3.addedAt || 0) - (b2.addedAt || 0) || a3.eid.localeCompare(b2.eid));
}

// src/core/running.ts
function fmtPace(sec) {
  if (!(sec > 0)) return "\u2014";
  const m3 = Math.floor(sec / 60), s3 = Math.round(sec % 60);
  return `${m3}:${String(s3).padStart(2, "0")}`;
}

// src/core/qr.ts
var ECC_L = [
  { ec: 7, data: 19, align: [] },
  // v1, 21×21
  { ec: 10, data: 34, align: [6, 18] },
  // v2, 25×25
  { ec: 15, data: 55, align: [6, 22] },
  // v3, 29×29
  { ec: 20, data: 80, align: [6, 26] },
  // v4, 33×33
  { ec: 26, data: 108, align: [6, 30] }
  // v5, 37×37
];
var EXP = new Array(512);
var LOG = new Array(256);
(function initGF() {
  let x2 = 1;
  for (let i4 = 0; i4 < 255; i4++) {
    EXP[i4] = x2;
    LOG[x2] = i4;
    x2 <<= 1;
    if (x2 & 256) x2 ^= 285;
  }
  for (let i4 = 255; i4 < 512; i4++) EXP[i4] = EXP[i4 - 255];
})();
var gfMul = (a3, b2) => a3 === 0 || b2 === 0 ? 0 : EXP[LOG[a3] + LOG[b2]];
function reedSolomon(data, n2) {
  let gen = [1];
  for (let i4 = 0; i4 < n2; i4++) {
    const next = new Array(gen.length + 1).fill(0);
    for (let j3 = 0; j3 < gen.length; j3++) {
      next[j3] ^= gen[j3];
      next[j3 + 1] ^= gfMul(gen[j3], EXP[i4]);
    }
    gen = next;
  }
  const res = data.concat(new Array(n2).fill(0));
  for (let i4 = 0; i4 < data.length; i4++) {
    const coef = res[i4];
    if (coef !== 0) for (let j3 = 1; j3 < gen.length; j3++) res[i4 + j3] ^= gfMul(gen[j3], coef);
  }
  return res.slice(data.length);
}
function utf8(text) {
  const out = [];
  for (const b2 of new TextEncoder().encode(text)) out.push(b2);
  return out;
}
var getBit = (x2, i4) => (x2 >>> i4 & 1) !== 0;
function newGrid(size) {
  const mod = [];
  const fn = [];
  for (let r3 = 0; r3 < size; r3++) {
    mod.push(new Array(size).fill(false));
    fn.push(new Array(size).fill(false));
  }
  return { mod, fn };
}
function placeFinder(mod, fn, R2, C3, size) {
  for (let dr = -1; dr <= 7; dr++) {
    for (let dc = -1; dc <= 7; dc++) {
      const r3 = R2 + dr, c3 = C3 + dc;
      if (r3 < 0 || r3 >= size || c3 < 0 || c3 >= size) continue;
      fn[r3][c3] = true;
      let dark = false;
      if (dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6) {
        const d3 = Math.max(Math.abs(dr - 3), Math.abs(dc - 3));
        dark = d3 === 3 || d3 <= 1;
      }
      mod[r3][c3] = dark;
    }
  }
}
function placeAlignment(mod, fn, cr, cc) {
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      fn[cr + dr][cc + dc] = true;
      mod[cr + dr][cc + dc] = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
    }
  }
}
function formatBits(mask) {
  const data = 1 << 3 | mask;
  let rem = data;
  for (let i4 = 0; i4 < 10; i4++) rem = rem << 1 ^ (rem >> 9) * 1335;
  return (data << 10 | rem) ^ 21522;
}
function reserveFormat(fn, size) {
  for (let i4 = 0; i4 < 9; i4++) {
    fn[8][i4] = true;
    fn[i4][8] = true;
  }
  for (let i4 = 0; i4 < 8; i4++) {
    fn[8][size - 1 - i4] = true;
    fn[size - 1 - i4][8] = true;
  }
}
function drawFormat(mod, size, mask) {
  const bits = formatBits(mask);
  for (let i4 = 0; i4 < 6; i4++) mod[i4][8] = getBit(bits, i4);
  mod[7][8] = getBit(bits, 6);
  mod[8][8] = getBit(bits, 7);
  mod[8][7] = getBit(bits, 8);
  for (let i4 = 9; i4 < 15; i4++) mod[8][14 - i4] = getBit(bits, i4);
  for (let i4 = 0; i4 < 8; i4++) mod[8][size - 1 - i4] = getBit(bits, i4);
  for (let i4 = 8; i4 < 15; i4++) mod[size - 15 + i4][8] = getBit(bits, i4);
  mod[size - 8][8] = true;
}
var MASK_FN = [
  (r3, c3) => (r3 + c3) % 2 === 0,
  (r3) => r3 % 2 === 0,
  (_r, c3) => c3 % 3 === 0,
  (r3, c3) => (r3 + c3) % 3 === 0,
  (r3, c3) => (Math.floor(r3 / 2) + Math.floor(c3 / 3)) % 2 === 0,
  (r3, c3) => r3 * c3 % 2 + r3 * c3 % 3 === 0,
  (r3, c3) => (r3 * c3 % 2 + r3 * c3 % 3) % 2 === 0,
  (r3, c3) => ((r3 + c3) % 2 + r3 * c3 % 3) % 2 === 0
];
function penalty(mod, size) {
  let p3 = 0;
  for (let i4 = 0; i4 < size; i4++) {
    let runR = 1, runC = 1;
    for (let j3 = 1; j3 < size; j3++) {
      if (mod[i4][j3] === mod[i4][j3 - 1]) {
        runR++;
        if (runR === 5) p3 += 3;
        else if (runR > 5) p3++;
      } else runR = 1;
      if (mod[j3][i4] === mod[j3 - 1][i4]) {
        runC++;
        if (runC === 5) p3 += 3;
        else if (runC > 5) p3++;
      } else runC = 1;
    }
  }
  for (let r3 = 0; r3 < size - 1; r3++)
    for (let c3 = 0; c3 < size - 1; c3++)
      if (mod[r3][c3] === mod[r3][c3 + 1] && mod[r3][c3] === mod[r3 + 1][c3] && mod[r3][c3] === mod[r3 + 1][c3 + 1]) p3 += 3;
  const A3 = [true, false, true, true, true, false, true, false, false, false, false];
  const B3 = [false, false, false, false, true, false, true, true, true, false, true];
  const matches = (get, start) => {
    for (let pat = 0; pat < 11; pat++) if (get(start + pat) !== A3[pat]) return matchB(get, start);
    return true;
  };
  const matchB = (get, start) => {
    for (let pat = 0; pat < 11; pat++) if (get(start + pat) !== B3[pat]) return false;
    return true;
  };
  for (let i4 = 0; i4 < size; i4++)
    for (let j3 = 0; j3 <= size - 11; j3++) {
      if (matches((k3) => mod[i4][k3], j3)) p3 += 40;
      if (matches((k3) => mod[k3][i4], j3)) p3 += 40;
    }
  let dark = 0;
  for (let r3 = 0; r3 < size; r3++) for (let c3 = 0; c3 < size; c3++) if (mod[r3][c3]) dark++;
  const ratio = dark * 100 / (size * size);
  p3 += Math.floor(Math.abs(ratio - 50) / 5) * 10;
  return p3;
}
function qrMatrix(text) {
  const bytes = utf8(text);
  const need = 4 + 8 + bytes.length * 8;
  let vi = -1;
  for (let i4 = 0; i4 < ECC_L.length; i4++) if (ECC_L[i4].data * 8 >= need) {
    vi = i4;
    break;
  }
  if (vi < 0) return null;
  const spec = ECC_L[vi];
  const size = 17 + 4 * (vi + 1);
  const bits = [];
  const push = (val, len) => {
    for (let i4 = len - 1; i4 >= 0; i4--) bits.push(getBit(val, i4));
  };
  push(4, 4);
  push(bytes.length, 8);
  for (const b2 of bytes) push(b2, 8);
  const cap = spec.data * 8;
  for (let i4 = 0; i4 < 4 && bits.length < cap; i4++) bits.push(false);
  while (bits.length % 8 !== 0) bits.push(false);
  const padBytes = [236, 17];
  for (let i4 = 0; bits.length < cap; i4++) push(padBytes[i4 % 2], 8);
  const dataCw = [];
  for (let i4 = 0; i4 < bits.length; i4 += 8) {
    let b2 = 0;
    for (let j3 = 0; j3 < 8; j3++) b2 = b2 << 1 | (bits[i4 + j3] ? 1 : 0);
    dataCw.push(b2);
  }
  const all = dataCw.concat(reedSolomon(dataCw, spec.ec));
  const { mod, fn } = newGrid(size);
  placeFinder(mod, fn, 0, 0, size);
  placeFinder(mod, fn, 0, size - 7, size);
  placeFinder(mod, fn, size - 7, 0, size);
  for (let i4 = 8; i4 < size - 8; i4++) {
    const v3 = i4 % 2 === 0;
    if (!fn[6][i4]) {
      mod[6][i4] = v3;
      fn[6][i4] = true;
    }
    if (!fn[i4][6]) {
      mod[i4][6] = v3;
      fn[i4][6] = true;
    }
  }
  if (spec.align.length) {
    const first = spec.align[0], last = spec.align[spec.align.length - 1];
    for (const r3 of spec.align) for (const c3 of spec.align) {
      if (r3 === first && c3 === first || r3 === first && c3 === last || r3 === last && c3 === first) continue;
      placeAlignment(mod, fn, r3, c3);
    }
  }
  reserveFormat(fn, size);
  fn[size - 8][8] = true;
  let bi = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j3 = 0; j3 < 2; j3++) {
        const col = right - j3;
        const upward = (right + 1 & 2) === 0;
        const row = upward ? size - 1 - vert : vert;
        if (!fn[row][col] && bi < all.length * 8) {
          mod[row][col] = getBit(all[bi >> 3], 7 - (bi & 7));
          bi++;
        }
      }
    }
  }
  let best = -1, bestPenalty = Infinity;
  for (let m3 = 0; m3 < 8; m3++) {
    for (let r3 = 0; r3 < size; r3++) for (let c3 = 0; c3 < size; c3++) if (!fn[r3][c3] && MASK_FN[m3](r3, c3)) mod[r3][c3] = !mod[r3][c3];
    drawFormat(mod, size, m3);
    const pen = penalty(mod, size);
    if (pen < bestPenalty) {
      bestPenalty = pen;
      best = m3;
    }
    for (let r3 = 0; r3 < size; r3++) for (let c3 = 0; c3 < size; c3++) if (!fn[r3][c3] && MASK_FN[m3](r3, c3)) mod[r3][c3] = !mod[r3][c3];
  }
  for (let r3 = 0; r3 < size; r3++) for (let c3 = 0; c3 < size; c3++) if (!fn[r3][c3] && MASK_FN[best](r3, c3)) mod[r3][c3] = !mod[r3][c3];
  drawFormat(mod, size, best);
  return mod;
}
function qrSvg(text, opts = {}) {
  const m3 = qrMatrix(text);
  if (!m3) return null;
  const margin = opts.margin ?? 4;
  const n2 = m3.length;
  const dim = n2 + margin * 2;
  let path = "";
  for (let r3 = 0; r3 < n2; r3++) for (let c3 = 0; c3 < n2; c3++) if (m3[r3][c3]) path += `M${c3 + margin} ${r3 + margin}h1v1h-1z`;
  return `<svg viewBox="0 0 ${dim} ${dim}" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"><rect width="${dim}" height="${dim}" fill="#fff"/><path d="${path}" fill="#000"/></svg>`;
}

// src/core/profiles.ts
var P2 = (id, name2, me, about, goal, days, minutes, weeks, weekRange, asks, next) => ({ id, name: name2, me, about, goal, days, minutes, weeks, weekRange, asks, next });
var PROFILES = [
  P2("first_steps", "First Steps", "I've never really lifted", "Two simple full-body workouts that take turns. Same moves each week, so you learn them.", "beginner", [3, 3], [35, 45], 8, [8, 8], [], ["three_day_muscle", "strength_34", "glutes_back"]),
  P2("healthy_start", "Healthy Start", "I want to lose weight and don't know where to begin", "Two full-body strength days and one easy cardio day. No running and no breathless circuits.", "fat_loss", [3, 3], [35, 45], 8, [8, 8], ["focus"], ["lean_strong", "first_steps", "first_5k"]),
  P2("lean_strong", "Lean & Strong", "I lift already and want to lose fat, not muscle", "Heavy enough lifting to keep muscle, with short low-impact cardio after.", "fat_loss", [3, 5], [45, 60], 12, [8, 12], ["focus"], ["muscle_45", "strength_34", "three_day_muscle"]),
  P2("three_day_muscle", "Three-Day Muscle", "I want size from three solid sessions", "Three different full-body days, so every muscle is trained three times a week.", "muscle", [3, 3], [60, 75], 12, [12, 12], ["focus"], ["muscle_45", "strength_34", "lean_strong"]),
  P2("muscle_45", "Muscle 4\u20135 Days", "I want size and love being in the gym", "Upper and lower days, with even work for every muscle.", "muscle", [4, 5], [45, 75], 12, [12, 12], ["focus"], ["serious_strength", "three_day_muscle", "lean_strong"]),
  P2("glutes_back", "Glutes & Back", "I mainly want glutes and a stronger back", "Glutes and back every session, trained with real weight, plus a balanced full body.", "muscle", [3, 3], [45, 50], 12, [12, 12], [], ["muscle_45", "strength_34", "lean_strong"]),
  P2("thirty_minute", "30-Minute Lifter", "I know how to lift but have no time", "Paired exercises that keep you moving. Done in under 30 minutes.", "muscle", [3, 3], [25, 29], 8, [8, 8], ["focus"], ["three_day_muscle", "strength_34", "lean_strong"]),
  P2("strength_34", "Strength 3\u20134 Days", "I want to get stronger around a normal week", "Squat, bench and deadlift, each trained twice a week.", "strength", [3, 4], [45, 75], 13, [13, 13], ["focus"], ["serious_strength", "meet_prep", "muscle_45"]),
  P2("serious_strength", "Serious Strength", "I track every lift and want new maxes", "Two muscle-building days, a power day, then heavy lower and heavy upper.", "strength", [5, 5], [60, 75], 13, [13, 13], [], ["meet_prep", "muscle_45", "strength_34"]),
  P2("meet_prep", "Meet Prep", "I have a powerlifting meet or test date", "Squat, bench and deadlift several times a week, easing off so you peak on the day.", "powerlifting", [3, 5], [65, 85], 13, [8, 16], ["event_date"], ["muscle_45", "serious_strength", "strength_34"]),
  P2("first_5k", "First 5K", "I can run a mile or two and want to finish a 5K", "Three easy run-walks a week that slowly get longer. No timed tests.", "endurance", [3, 3], [25, 40], 8, [8, 10], ["longest_run"], ["faster_5k", "lift_run", "first_steps"]),
  P2("faster_5k", "Faster 5K/10K", "I run already and want to go faster or further", "One faster run, one long run and easy miles around them.", "endurance", [3, 5], [30, 60], 12, [10, 13], ["longest_run", "event_date"], ["half_marathon", "lift_run", "faster_5k"]),
  P2("half_marathon", "Half Marathon", "I'm training for 13.1 miles", "A faster run, one strength day, an easy run and a long run that builds each week.", "endurance", [4, 4], [45, 120], 13, [10, 20], ["longest_run", "event_date"], ["faster_5k", "lift_run", "strength_34"]),
  P2("lift_run", "Lift + Run", "I want to be good at both", "Full-body lifting and running on separate days, so neither spoils the other.", "hybrid", [3, 5], [45, 75], 12, [12, 12], ["longest_run", "cardio"], ["half_marathon", "strength_34", "faster_5k"]),
  P2("fitness_test", "Fitness Test", "I have a police, fire or military test", "Strength, conditioning and practice at the test itself.", "hybrid", [4, 5], [50, 65], 12, [12, 24], ["test_type", "event_date", "longest_run"], ["lift_run", "strength_34", "faster_5k"])
];
var profileById = (id) => PROFILES.find((p3) => p3.id === id) || null;
var WANTS = [
  { id: "start", label: "Get started", line: "I'm new, or coming back after years", profiles: ["first_steps", "healthy_start", "first_5k"] },
  { id: "lose_fat", label: "Lose fat", line: "Lose weight and feel better", profiles: ["healthy_start", "lean_strong"] },
  { id: "muscle", label: "Build muscle", line: "Get bigger or change my shape", profiles: ["first_steps", "three_day_muscle", "muscle_45", "glutes_back"] },
  { id: "strength", label: "Get stronger", line: "Lift more weight", profiles: ["first_steps", "strength_34", "serious_strength", "meet_prep"] },
  { id: "run", label: "Run", line: "Finish a race or get faster", profiles: ["first_5k", "faster_5k", "half_marathon"] },
  { id: "lift_run", label: "Lift and run", line: "Be good at both", profiles: ["lift_run"] },
  { id: "test", label: "Pass a test", line: "Police, fire or military", profiles: ["fitness_test"] }
];
var TEST_TYPES = [
  { id: "military", label: "Military", line: "Push-ups, core and a timed run" },
  { id: "fire", label: "Firefighter", line: "Stairs, carries and drags. No running" },
  { id: "police_job", label: "Police: job tasks", line: "Obstacles, drags and short sprints" },
  { id: "police_norms", label: "Police: fitness scores", line: "Push-ups, sit-ups, 300 m and 1.5 miles" }
];
var FOCUS_OPTIONS = [
  { id: "none", label: "Balanced" },
  { id: "glutes", label: "Glutes" },
  { id: "legs", label: "Legs" },
  { id: "back", label: "Back" },
  { id: "chest", label: "Chest" },
  { id: "shoulders", label: "Shoulders" },
  { id: "arms", label: "Arms" }
];
var clamp = (n2, lo, hi) => Math.max(lo, Math.min(hi, n2));
var floor1 = (n2) => Math.floor(n2 * 10 + 1e-6) / 10;
function deloadWeeks(id, weeks) {
  switch (id) {
    case "three_day_muscle":
    case "muscle_45":
    case "glutes_back":
      return [Math.round(weeks / 2), weeks];
    case "lean_strong":
      return weeks > 8 ? [Math.round(weeks / 2)] : [5];
    case "strength_34":
    case "serious_strength":
      return [5, 10];
    case "meet_prep":
      return [Math.round(weeks * 6 / 13)];
    case "faster_5k":
    case "half_marathon": {
      const out = [];
      for (let w3 = 4; w3 <= weeks - 3; w3 += 4) out.push(w3);
      return out;
    }
    case "lift_run":
      return [4, 8];
    case "fitness_test":
      return mockTestWeeks(weeks).map((w3) => w3 + 1);
    default:
      return [];
  }
}
function mockTestWeeks(weeks) {
  return [Math.round(weeks * 5 / 12), Math.round(weeks * 9 / 12)];
}
var hasTest = (c3) => !c3.gentle && ["strength_34", "serious_strength", "meet_prep", "faster_5k", "half_marathon", "fitness_test"].includes(c3.id);
var PATTERN = (() => {
  const m3 = {};
  const put = (p3, ids) => ids.split(" ").forEach((i4) => {
    m3[i4] = p3;
  });
  put("squat", "squat paused_squat front_squat goblet_squat leg_press bss lunge step_up split_squat air_squat");
  put("hinge", "deadlift rdl db_rdl kb_swing back_extension glute_bridge single_leg_bridge bb_hip_thrust hip_thrust");
  put("hpush", "bench paused_bench floor_press db_floor_press db_bench incline_db machine_chest_press pushup decline_pushup cgbench dip diamond_pushup");
  put("vpush", "ohp bb_ohp pike_pushup");
  put("hpull", "row db_row chest_supported_row seated_cable_row band_row inverted_row backpack_row");
  put("vpull", "lat_pulldown pullup band_pulldown prone_pulldown");
  put("core", "plank side_plank toe_tap cable_crunch hanging_leg_raise situp suitcase farmer");
  return m3;
})();
var LONG_GOAL = { faster_5k: [3, 8], half_marathon: [8, 12.5], lift_run: [3, 7], fitness_test: [2.5, 5] };
function longRunMiles(c3, week, recent) {
  const [from, to] = LONG_GOAL[c3.id] || [2, 6];
  const baseline = clamp(c3.longestRun || 2, 1, to);
  const lastHard = c3.weeks - (hasTest(c3) ? c3.id === "half_marathon" ? 2 : 1 : 0);
  const del = deloadWeeks(c3.id, c3.weeks);
  const log = [{ w: 0, mi: baseline }];
  let out = baseline;
  const last = clamp(week, 1, c3.weeks);
  for (let w3 = 1; w3 <= last; w3++) {
    if (recent && recent.week === w3) {
      log.length = 0;
      log.push({ w: w3 - 1, mi: Math.max(1, recent.miles) });
    }
    const seen = log.filter((l3) => l3.w >= w3 - 4).map((l3) => l3.mi);
    const ceiling = 1.1 * (seen.length ? Math.max(...seen) : baseline);
    const goal = from + (to - from) * clamp((w3 - 1) / Math.max(1, lastHard - 1), 0, 1);
    let mi;
    if (del.includes(w3)) mi = 0.75 * Math.max(...seen);
    else if (w3 > lastHard) mi = 0.65 * Math.max(...seen);
    else mi = Math.min(Math.max(goal, baseline), ceiling, to);
    out = Math.max(1, floor1(mi));
    log.push({ w: w3, mi: out });
  }
  return out;
}
var LIFTING = ["three_day_muscle", "muscle_45", "glutes_back", "strength_34", "serious_strength", "meet_prep", "thirty_minute"];
function matchProfile(a3) {
  const list = (WANTS.find((w3) => w3.id === a3.want) || WANTS[0]).profiles;
  const notes = [];
  const longest = Number(a3.longestRun) || 0;
  let id = a3.pick && profileById(a3.pick) ? a3.pick : list[0];
  const picked = id;
  const name2 = (x2) => profileById(x2).name;
  if (!a3.pick) {
    if (a3.want === "muscle") id = a3.experience === "never" ? "first_steps" : a3.days >= 4 ? "muscle_45" : "three_day_muscle";
    else if (a3.want === "strength") id = a3.experience === "never" ? "first_steps" : a3.days >= 5 ? "serious_strength" : "strength_34";
    else if (a3.want === "lose_fat") id = a3.experience === "regular" ? "lean_strong" : "healthy_start";
    else if (a3.want === "run") id = longest >= 3 ? "faster_5k" : "first_5k";
  }
  if (a3.experience === "never" && (LIFTING.includes(id) || id === "lean_strong")) {
    const later = name2(id);
    id = id === "lean_strong" ? "healthy_start" : "first_steps";
    notes.push(`You haven't lifted before, so start here. ${later} comes next.`);
  } else if ((id === "faster_5k" || id === "half_marathon") && longest < 3) {
    notes.push(`Your longest recent run is under 3 miles, so First 5K comes before ${name2(id)}.`);
    id = "first_5k";
  } else if (a3.minutes <= 30 && a3.experience !== "never" && LIFTING.includes(id) && id !== "thirty_minute") {
    notes.push(`${name2(id)} needs longer sessions. This one is built for 30 minutes.`);
    id = "thirty_minute";
  }
  const down = { serious_strength: "strength_34", muscle_45: "three_day_muscle", half_marathon: "faster_5k", fitness_test: "lift_run" };
  const need = profileById(id).days[0];
  if (a3.days < need && down[id]) {
    notes.push(`${name2(id)} needs ${need} days a week. This is the closest plan for ${a3.days}.`);
    id = down[id];
  }
  const p3 = profileById(id);
  if (a3.days > p3.days[1]) notes.push(`This plan uses ${p3.days[1]} days. Keep the others for rest or easy walks.`);
  if (a3.minutes < p3.minutes[0]) notes.push(`We trimmed sessions to about ${a3.minutes} minutes. ${p3.minutes[0]} works better.`);
  const near = [picked, ...list, ...p3.next].filter((x2, i4, arr) => x2 !== id && arr.indexOf(x2) === i4);
  const wantText = { start: "you're getting started", lose_fat: "you want to lose fat", muscle: "you want to build muscle", strength: "you want to get stronger", run: "you want to run", lift_run: "you want to lift and run", test: "you have a test to pass" };
  const exp = a3.want === "run" ? longest > 0 ? `your longest recent run is ${longest} ${longest === 1 ? "mile" : "miles"}` : "you're new to running" : a3.experience === "never" ? "you're new to lifting" : a3.experience === "some" ? "you've lifted a little" : "you already lift";
  return { id, why: `Because ${wantText[a3.want]}, ${exp} and have ${a3.days} days a week.`, notes, alternatives: near.slice(0, 2) };
}
var daysApart = (a3, b2) => {
  const t3 = (s3) => {
    const [y3, m3, d3] = s3.split("-").map(Number);
    return Date.UTC(y3, m3 - 1, d3);
  };
  return Math.round((t3(b2) - t3(a3)) / 864e5);
};
function planWeeks(id, o3 = {}) {
  const p3 = profileById(id), [lo, hi] = p3.weekRange;
  if (o3.eventDate && o3.startDate && p3.asks.includes("event_date")) {
    const n2 = Math.floor(daysApart(o3.startDate, o3.eventDate) / 7) + 1;
    if (n2 >= lo && n2 <= hi) return { weeks: n2, note: `Timed to finish on ${o3.eventDate}.` };
    if (n2 > hi) return { weeks: hi, note: `Your date is ${n2} weeks away. This ${hi}-week plan ends before it, and then we'll plan the last stretch.` };
    return { weeks: lo, note: n2 > 0 ? `Your date is only ${n2} week${n2 === 1 ? "" : "s"} away. ${lo} weeks is the safest short build, so the plan runs past it.` : "That date has passed, so we used the normal length." };
  }
  const L2 = Number(o3.longestRun) || 0;
  if (id === "first_5k") return { weeks: L2 >= 1.5 ? 8 : 10, note: "" };
  if (id === "half_marathon" && L2 < 8) {
    for (let w3 = p3.weeks; w3 <= hi; w3++) if (longRunMiles({ ...defaultConfig(id), weeks: w3, longestRun: Math.max(3, L2) }, w3 - 2) >= 11) return { weeks: w3, note: w3 > p3.weeks ? `A little longer than usual, so your long run can build safely from ${L2} miles.` : "" };
    return { weeks: hi, note: `Built long and slow because your longest run is ${L2} miles.` };
  }
  return { weeks: p3.weeks, note: "" };
}
function defaultConfig(id) {
  const p3 = profileById(id);
  return { id, days: p3.days[0], minutes: p3.minutes[1] > 100 ? 60 : Math.round((p3.minutes[0] + p3.minutes[1]) / 2), weeks: p3.weeks, focus: "none", longestRun: id === "half_marathon" ? 6 : id === "first_5k" ? 1 : 3, cardio: "run", test: "military", eventDate: "", gentle: false };
}
function normalizeConfig(raw) {
  const p3 = profileById(raw && raw.id);
  if (!p3) return null;
  const d3 = defaultConfig(p3.id);
  const num = (v3, def, lo, hi) => Number.isFinite(Number(v3)) && v3 !== "" && v3 != null ? clamp(Number(v3), lo, hi) : def;
  return {
    id: p3.id,
    days: Math.round(num(raw.days, d3.days, p3.days[0], p3.days[1])),
    minutes: Math.round(num(raw.minutes, d3.minutes, Math.min(25, p3.minutes[0]), Math.max(p3.minutes[1], p3.id === "half_marathon" ? 120 : 0))),
    weeks: Math.round(num(raw.weeks, d3.weeks, p3.weekRange[0], p3.weekRange[1])),
    focus: FOCUS_OPTIONS.some((f4) => f4.id === raw.focus) ? raw.focus : "none",
    longestRun: num(raw.longestRun, d3.longestRun, 0, 30),
    cardio: raw.cardio === "low" ? "low" : "run",
    test: TEST_TYPES.some((t3) => t3.id === raw.test) ? raw.test : "military",
    eventDate: /^\d{4}-\d{2}-\d{2}$/.test(String(raw.eventDate || "")) ? String(raw.eventDate) : "",
    gentle: !!raw.gentle
  };
}

// src/core/run-steps.ts
function runOutline(p3, pro) {
  const t3 = (s3) => s3.sec == null ? "" : s3.sec >= 60 && s3.sec % 60 === 0 ? `${s3.sec / 60} min` : fmtPace(s3.sec), out = [];
  const at = (s3) => pro && s3.pace ? ` at ${fmtPace(s3.pace)}/mi` : "";
  const work = p3.steps.filter((s3) => s3.kind === "work"), rec = p3.steps.filter((s3) => s3.kind === "recover");
  let folded = false;
  for (const s3 of p3.steps) {
    if (work.length > 1 && (s3.kind === "work" || s3.kind === "recover")) {
      if (folded) continue;
      folded = true;
      const w3 = work[0], name2 = w3.label.replace(/ · \d+ of \d+$/, "").replace(/^Round \d+ of \d+$/, "Round");
      out.push(`${work.length} \xD7 ${name2}, ${t3(w3)}${at(w3)}${rec.length ? `, with ${t3(rec[0])} ${rec[0].label.toLowerCase()} between` : ""}`);
    } else if (!(folded && s3.kind === "steady")) out.push(`${s3.label}${t3(s3) ? `, ${t3(s3)}` : ""}${at(s3)}`);
  }
  return out;
}
var startClock = (now) => ({ step: 0, stepStart: now, pausedAt: null, spent: [] });
var isRunOver = (p3, c3) => c3.step >= p3.steps.length;
function advanceClock(p3, c3, now) {
  if (c3.pausedAt != null) return c3;
  let { step, stepStart } = c3;
  const spent = c3.spent.slice();
  while (step < p3.steps.length) {
    const sec = p3.steps[step].sec;
    if (sec == null || now - stepStart < sec * 1e3) break;
    spent.push(sec);
    stepStart += sec * 1e3;
    step++;
  }
  return step === c3.step ? c3 : { ...c3, step, stepStart, spent };
}
function endStep(p3, c3, now) {
  if (isRunOver(p3, c3)) return c3;
  const at = c3.pausedAt ?? now;
  return { step: c3.step + 1, stepStart: now, pausedAt: null, spent: [...c3.spent, Math.max(0, (at - c3.stepStart) / 1e3)] };
}
var pauseClock = (c3, now) => c3.pausedAt == null ? { ...c3, pausedAt: now } : c3;
var resumeClock = (c3, now) => c3.pausedAt == null ? c3 : { ...c3, stepStart: c3.stepStart + (now - c3.pausedAt), pausedAt: null };
function stopClock(p3, c3, now) {
  return isRunOver(p3, c3) ? c3 : { ...endStep(p3, c3, now), step: p3.steps.length };
}
function clockReading(p3, c3, now) {
  const at = c3.pausedAt ?? now, s3 = p3.steps[c3.step], done = c3.spent.reduce((t3, x2) => t3 + x2, 0);
  const inStep = s3 ? Math.max(0, (at - c3.stepStart) / 1e3) : 0;
  return { inStep, left: s3 && s3.sec != null ? Math.max(0, s3.sec - inStep) : null, total: done + inStep };
}
function runResult(p3, c3) {
  const seconds = Math.round(c3.spent.reduce((t3, x2) => t3 + x2, 0));
  const planned = p3.steps.reduce((t3, s3, i4) => t3 + (s3.sec ?? c3.spent[i4] ?? 0), 0);
  let workDone = 0, testSeconds = 0;
  p3.steps.forEach((s3, i4) => {
    if (s3.kind === "work" && (c3.spent[i4] || 0) > 0) {
      if (s3.sec == null || c3.spent[i4] >= s3.sec * 0.8) workDone++;
      if (s3.sec == null) testSeconds = Math.round(c3.spent[i4]);
    }
  });
  const share = planned > 0 ? Math.min(1, seconds / planned) : 1;
  const miles = p3.testMinutes ? 0 : p3.testMiles ? p3.testMiles : Math.round(p3.miles * share * 100) / 100;
  const forPace = p3.testMiles ? testSeconds : seconds;
  return { seconds, miles, pace: miles > 0 && forPace > 0 ? Math.round(forPace / miles) : 0, workDone, testSeconds };
}

// src/ui/run-player.tsx
var read = (k3) => {
  try {
    const v3 = JSON.parse(localStorage.getItem(k3) || "null");
    return v3 && v3.clock ? v3 : null;
  } catch {
    return null;
  }
};
var write = (k3, v3) => {
  try {
    if (v3) localStorage.setItem(k3, JSON.stringify(v3));
    else localStorage.removeItem(k3);
  } catch {
  }
};
function RunPlayer(p3) {
  const { plan, units: u4 } = p3;
  const [clock, setClock] = d2(() => {
    const s4 = read(p3.storeKey);
    return s4 ? advanceClock(plan, s4.clock, Date.now()) : null;
  });
  const [treadmill, setTreadmill] = d2(() => !!read(p3.storeKey)?.treadmill);
  const [now, setNow] = d2(Date.now());
  const [form, setForm] = d2(() => !!clock && isRunOver(plan, clock));
  const [stopAsk, setStopAsk] = d2(false);
  const lastBeep = A2("");
  const running = !!clock && !form;
  const put = (c3) => {
    setClock(c3);
    write(p3.storeKey, { clock: c3, treadmill });
  };
  y2(() => {
    if (!running) return;
    const tick = () => {
      const t3 = Date.now();
      setNow(t3);
      setClock((c3) => {
        if (!c3) return c3;
        const n2 = advanceClock(plan, c3, t3);
        if (n2 !== c3) {
          write(p3.storeKey, { clock: n2, treadmill });
          const s4 = plan.steps[n2.step];
          p3.cue(!s4 ? "finish" : s4.kind === "work" ? "go" : "rest");
          try {
            navigator.vibrate && navigator.vibrate(s4 && s4.kind === "work" ? [120, 60, 120] : [200]);
          } catch {
          }
          if (!s4) setForm(true);
        } else if (n2.pausedAt == null) {
          const left = clockReading(plan, n2, t3).left, k3 = left != null && left <= 3.05 && left > 0 ? `${n2.step}:${Math.ceil(left)}` : "";
          if (k3 && k3 !== lastBeep.current) {
            lastBeep.current = k3;
            p3.cue("count");
          }
        }
        return n2;
      });
    };
    const id = setInterval(tick, 200);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [running, treadmill]);
  const speed = (pace) => !pace ? "" : treadmill ? `${Math.round(u4.milesToInput(3600 / pace) * 10) / 10} ${u4.dist === "km" ? "km/h" : "mph"}` : p3.coached ? "" : `${fmtPace(pace / (u4.milesToInput(1) || 1))}/${u4.dist}`;
  if (form) return /* @__PURE__ */ u3(RunForm, { ...p3, clock, treadmill, onBack: clock ? void 0 : () => setForm(false), onSaved: () => write(p3.storeKey, null) });
  if (!clock) return /* @__PURE__ */ u3("div", { class: "sp-main run-preview", children: [
    /* @__PURE__ */ u3("div", { class: "sp-kicker", children: plan.testMiles || plan.testMinutes ? "Fitness test" : plan.needsDistance ? "Run" : "Cardio" }),
    /* @__PURE__ */ u3("h2", { class: "sp-exname", children: p3.name }),
    plan.miles ? /* @__PURE__ */ u3("p", { class: "run-total", children: [
      plan.testMiles ? "" : "About ",
      u4.milesToInput(plan.miles),
      " ",
      u4.dist
    ] }) : null,
    /* @__PURE__ */ u3("ol", { class: "run-steps", children: runOutline(plan, !p3.coached).map((l3, i4) => /* @__PURE__ */ u3("li", { children: l3 }, i4)) }),
    p3.note ? /* @__PURE__ */ u3("p", { class: "sp-cue", children: p3.note }) : null,
    plan.needsDistance ? /* @__PURE__ */ u3("div", { class: "k-seg", role: "radiogroup", "aria-label": "Where are you running?", children: [["Outside", false], ["Treadmill", true]].map(([l3, v3]) => /* @__PURE__ */ u3("button", { type: "button", role: "radio", "aria-checked": treadmill === v3, class: treadmill === v3 ? "on" : "", onClick: () => setTreadmill(v3), children: l3 }, String(l3))) }) : null,
    /* @__PURE__ */ u3("button", { type: "button", class: "sp-log k-pin", onClick: () => {
      p3.cue("go");
      put(startClock(Date.now()));
    }, children: "Start timer" }),
    /* @__PURE__ */ u3("div", { class: "k-row", children: [
      /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", onClick: () => setForm(true), children: "Already did it" }),
      p3.onSwap ? /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", onClick: p3.onSwap, children: "Swap" }) : null,
      /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", onClick: p3.onSkip, children: "Skip" })
    ] }),
    /* @__PURE__ */ u3("p", { class: "k-hint", children: "Sounds may stop if your phone locks. The timer keeps going." })
  ] });
  const s3 = plan.steps[clock.step], next = plan.steps[clock.step + 1], r3 = clockReading(plan, clock, now), paused = clock.pausedAt != null;
  return /* @__PURE__ */ u3("div", { class: `sp-main run-live run-${s3 ? s3.kind : "steady"}`, children: [
    /* @__PURE__ */ u3("div", { class: "sp-kicker", children: paused ? "Paused" : s3 ? s3.label : "" }),
    /* @__PURE__ */ u3("div", { class: "run-time", role: "timer", "aria-label": s3 ? `${s3.label}, ${clockText(r3.left ?? r3.inStep)}` : "", children: clockText(r3.left != null ? Math.ceil(r3.left) : r3.inStep) }),
    s3 && speed(s3.pace) ? /* @__PURE__ */ u3("p", { class: "run-target", children: speed(s3.pace) }) : null,
    /* @__PURE__ */ u3("p", { class: "run-cue", children: s3 ? s3.cue : "" }),
    /* @__PURE__ */ u3("div", { class: "run-dots", "aria-hidden": "true", children: plan.steps.map((x2, i4) => /* @__PURE__ */ u3("i", { class: `${x2.kind} ${i4 < clock.step ? "past" : i4 === clock.step ? "now" : ""}`, style: `flex-grow:${Math.max(20, x2.sec ?? 400)}` }, i4)) }),
    /* @__PURE__ */ u3("p", { class: "run-next", children: [
      next ? `Next: ${next.label}${next.sec ? `, ${clockText(next.sec)}` : ""}` : "Last part",
      " \xB7 ",
      clockText(r3.total),
      " total"
    ] }),
    /* @__PURE__ */ u3("button", { type: "button", class: "sp-log k-pin", onClick: () => put(paused ? resumeClock(clock, Date.now()) : pauseClock(clock, Date.now())), children: paused ? "Keep going" : "Pause" }),
    /* @__PURE__ */ u3("div", { class: "k-row", children: [
      /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-tall", onClick: () => {
        const n2 = endStep(plan, clock, Date.now());
        put(n2);
        if (isRunOver(plan, n2)) setForm(true);
      }, children: s3 && s3.sec == null ? "Finished the distance" : "End this part" }),
      stopAsk ? /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-tall k-btn-danger", onClick: () => {
        put(stopClock(plan, clock, Date.now()));
        setForm(true);
      }, children: "Yes, stop" }) : /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-tall", onClick: () => setStopAsk(true), children: [
        "Stop ",
        plan.needsDistance ? "run" : "here"
      ] })
    ] })
  ] });
}
function RunForm(p3) {
  const { plan, units: u4 } = p3, isTest = !!(plan.testMiles || plan.testMinutes);
  const r3 = p3.clock ? runResult(plan, p3.clock) : { seconds: 0, miles: plan.testMiles || 0, workDone: plan.steps.filter((s3) => s3.kind === "work").length, testSeconds: 0, pace: 0 };
  const [dist, setDist] = d2(r3.miles ? String(u4.milesToInput(r3.miles)) : "");
  const [time, setTime] = d2(plan.testMiles ? r3.testSeconds ? clockText(r3.testSeconds) : "" : plan.testMinutes ? "12:00" : r3.seconds ? clockText(r3.seconds) : "");
  const [feel, setFeel] = d2(isTest ? "hard" : ""), [hr, setHr] = d2(""), [shoe, setShoe] = d2(p3.shoes[0]?.id || "");
  const [err, setErr] = d2(""), [busy, setBusy] = d2(false);
  const sec = parseClock(time), miles = u4.milesFromInput(Number(dist) || 0), v3 = (e3) => e3.target.value;
  const pace = miles > 0 && sec > 0 ? sec / u4.milesToInput(miles) : 0;
  const save = async () => {
    if (!(sec > 0)) {
      setErr("Enter your time, like 25:00.");
      return;
    }
    if (plan.needsDistance && !(miles > 0)) {
      setErr("Enter how far you went. A map or treadmill reading is fine.");
      return;
    }
    if (plan.needsDistance && sec / miles < 210) {
      setErr("That's faster than the mile world record. Check the time and distance.");
      return;
    }
    setBusy(true);
    const ok = await p3.onSave({ seconds: sec, miles: plan.needsDistance ? miles : 0, outcome: feel, hr: Number(hr) || void 0, shoeId: shoe || void 0, note: p3.treadmill ? "Treadmill" : void 0, workDone: r3.workDone, testSeconds: isTest ? sec : void 0 });
    setBusy(false);
    if (ok) p3.onSaved();
    else setErr("That didn't save. Try again.");
  };
  return /* @__PURE__ */ u3("div", { class: "sp-main run-form", children: [
    /* @__PURE__ */ u3("div", { class: "sp-kicker", children: p3.name }),
    /* @__PURE__ */ u3("h2", { class: "sp-exname", children: plan.testMinutes ? "How far did you get?" : plan.testMiles ? "What was your time?" : "How did it go?" }),
    p3.clock && plan.needsDistance && !isTest ? /* @__PURE__ */ u3("p", { class: "sp-cue", children: "Distance is the plan's estimate. Change it if you know the real number." }) : null,
    /* @__PURE__ */ u3("div", { class: "rec-fields", children: [
      plan.needsDistance ? /* @__PURE__ */ u3("label", { class: "k-field k-field-big", children: [
        "Distance (",
        u4.dist,
        ")",
        /* @__PURE__ */ u3("input", { type: "text", inputMode: "decimal", value: dist, onInput: (e3) => setDist(v3(e3)) })
      ] }) : null,
      /* @__PURE__ */ u3("label", { class: "k-field k-field-big", children: [
        "Time",
        /* @__PURE__ */ u3("input", { type: "text", value: time, placeholder: "25:00", onInput: (e3) => setTime(v3(e3)) })
      ] })
    ] }),
    pace ? /* @__PURE__ */ u3("p", { class: "run-pace", children: [
      /* @__PURE__ */ u3("b", { children: clockText(pace) }),
      " per ",
      u4.dist === "km" ? "km" : "mile"
    ] }) : null,
    /* @__PURE__ */ u3(FeelRow, { value: feel, coached: p3.coached, onPick: setFeel, question: "How did it feel?" }),
    plan.needsDistance ? /* @__PURE__ */ u3("details", { class: "run-more", children: [
      /* @__PURE__ */ u3("summary", { children: [
        "Heart rate",
        p3.shoes.length ? ` and shoes (${p3.shoes.find((x2) => x2.id === shoe)?.name || "none"})` : ""
      ] }),
      /* @__PURE__ */ u3("div", { class: "rec-fields", children: [
        /* @__PURE__ */ u3("label", { class: "k-field", children: [
          "Average heart rate",
          /* @__PURE__ */ u3("input", { type: "text", inputMode: "numeric", value: hr, placeholder: "Optional", onInput: (e3) => setHr(v3(e3)) })
        ] }),
        p3.shoes.length ? /* @__PURE__ */ u3("label", { class: "k-field", children: [
          "Shoes",
          /* @__PURE__ */ u3("select", { value: shoe, onChange: (e3) => setShoe(e3.target.value), children: [
            /* @__PURE__ */ u3("option", { value: "", children: "None" }),
            p3.shoes.map((s3) => /* @__PURE__ */ u3("option", { value: s3.id, children: s3.name }, s3.id))
          ] })
        ] }) : null
      ] })
    ] }) : null,
    err ? /* @__PURE__ */ u3("p", { class: "k-err", role: "alert", children: err }) : null,
    /* @__PURE__ */ u3("button", { type: "button", class: "sp-log k-pin", disabled: busy, onClick: save, children: busy ? "Saving\u2026" : plan.needsDistance ? isTest ? "Save result" : "Save run" : "Save" }),
    p3.onBack ? /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", onClick: p3.onBack, children: "Back" }) : null
  ] });
}

// src/ui/session-player.tsx
var LB = { mass: "lb", toInput: (v3) => Math.round(v3 * 10) / 10, fromInput: (v3) => v3, dist: "mi", milesToInput: (v3) => Math.round(v3 * 100) / 100, milesFromInput: (v3) => v3 };
var setsIn = (l3) => l3.reduce((t3, x2) => t3 + (x2.count || 1), 0);
var needs = (e3) => e3.run ? 1 : e3.sets;
var loggedOf = (e3) => e3.logged || Array.from({ length: e3.doneSets }, () => ({ id: "", reps: e3.reps, weightLb: e3.weightLb }));
function SessionPlayer(p3) {
  const a3 = p3.actions, units = p3.units || LB;
  const [list, setList] = d2(p3.exercises);
  const [logged, setLogged] = d2(() => p3.exercises.map(loggedOf));
  const count = (l3, i4, inList = list) => inList[i4].run ? Math.min(1, l3[i4].length) : setsIn(l3[i4]);
  const start = p3.exercises.map(loggedOf);
  const firstOpen = p3.exercises.findIndex((e3, i4) => count(start, i4, p3.exercises) < needs(e3));
  const [idx, setIdx] = d2(Math.max(0, firstOpen));
  const [wLb, setWLb] = d2(() => p3.exercises.map((e3) => e3.weightLb));
  const [reps, setReps] = d2(() => p3.exercises.map((e3) => e3.reps));
  const [skipped, setSkipped] = d2([]);
  const [lastSet, setLastSet] = d2(null);
  const [phase, setPhase] = d2(p3.exercises.length && firstOpen < 0 ? "done" : p3.warmup.length && start.every((l3) => !l3.length) ? "warmup" : "lift");
  const [wuChecked, setWuChecked] = d2(() => p3.warmup.map((w3) => w3.checked));
  const [restLeft, setRestLeft] = d2(0);
  const [restTotal, setRestTotal] = d2(1);
  const [pr, setPr] = d2("");
  const [busy, setBusy] = d2(false);
  const [sheet, setSheet] = d2("");
  const [editId, setEditId] = d2("");
  const [finisherAdded, setFinisherAdded] = d2(false);
  const [reason, setReason] = d2("");
  const [alts, setAlts] = d2(null);
  const restUntil = A2(0);
  const startTs = A2(Date.now());
  const root = useDialog(() => setSheet("exit"));
  const ex = list[idx];
  const doneAt = (i4, l3 = logged) => count(l3, i4);
  const complete = (i4, l3 = logged) => doneAt(i4, l3) >= needs(list[i4]);
  const totalLogged = list.reduce((t3, _3, i4) => t3 + doneAt(i4), 0);
  const exDone = list.filter((_3, i4) => complete(i4)).length;
  const isSkipped = (e3) => skipped.includes(e3.eid);
  y2(() => {
    if (phase !== "rest") return;
    const t3 = setInterval(() => {
      const left2 = (restUntil.current - Date.now()) / 1e3;
      if (left2 <= 0) {
        clearInterval(t3);
        setPhase("lift");
        try {
          a3.cue("rest");
        } catch {
        }
        try {
          if (navigator.vibrate) navigator.vibrate([60, 40, 60]);
        } catch {
        }
      } else setRestLeft(left2);
    }, 200);
    return () => clearInterval(t3);
  }, [phase]);
  const nextOpen = (from, l3, skip = skipped, inList = list) => {
    for (let k3 = 0; k3 < inList.length; k3++) {
      const i4 = (from + k3) % inList.length;
      if (!skip.includes(inList[i4].eid) && count(l3, i4, inList) < needs(inList[i4])) return i4;
    }
    return null;
  };
  const nextInPair = (from, l3) => {
    const key = list[from].pair;
    if (!key) return null;
    for (let k3 = 1; k3 < list.length; k3++) {
      const i4 = (from + k3) % list.length;
      if (list[i4].pair === key && !isSkipped(list[i4]) && !complete(i4, l3)) return i4;
    }
    return null;
  };
  const startRest = (sec) => {
    const s3 = Math.max(5, sec);
    restUntil.current = Date.now() + s3 * 1e3;
    setRestTotal(s3);
    setRestLeft(s3);
    setPhase("rest");
  };
  const takeList = (full, keep = false) => {
    setLogged(full.map(loggedOf));
    setWLb((w3) => full.map((e3, i4) => keep && i4 < w3.length ? w3[i4] : e3.weightLb));
    setReps((r3) => full.map((e3, i4) => keep && i4 < r3.length ? r3[i4] : e3.reps));
    setList(full);
  };
  const adj = (kind, dir) => {
    if (kind === "w") setWLb((arr) => arr.map((v3, i4) => {
      if (i4 !== idx) return v3;
      const lad = ex.ladder;
      if (lad && lad.length) {
        if (v3 <= 0) return dir === 1 ? lad[0] : 0;
        let ni = 0, bd = Infinity;
        for (let k3 = 0; k3 < lad.length; k3++) {
          const d3 = Math.abs(lad[k3] - v3);
          if (d3 < bd) {
            bd = d3;
            ni = k3;
          }
        }
        const cur = lad[ni];
        const t3 = Math.abs(cur - v3) < 0.05 ? ni + dir : dir === 1 ? cur > v3 ? ni : ni + 1 : cur < v3 ? ni : ni - 1;
        return lad[Math.max(0, Math.min(lad.length - 1, t3))];
      }
      return Math.max(0, v3 === 0 && dir === 1 && (ex.barbell || ex.plateHtml) ? 45 : v3 + dir * ex.stepLb);
    }));
    else setReps((arr) => arr.map((v3, i4) => i4 === idx ? Math.max(1, v3 + dir) : v3));
  };
  const moveOn = (l3, from) => {
    const cur = list[from], partner = nextInPair(from, l3);
    if (partner != null) {
      setIdx(partner);
      startRest(cur.restSec);
      return;
    }
    if (!complete(from, l3)) {
      startRest(cur.restSec);
      return;
    }
    const n2 = nextOpen(from + 1, l3);
    if (n2 == null) {
      setPhase("done");
      return;
    }
    setIdx(n2);
    if (cur.run) {
      setPhase("lift");
      return;
    }
    startRest(cur.pair || cur.group === "finisher" ? cur.restSec : Math.max(45, cur.restSec));
  };
  const logCurrent = async () => {
    if (busy) return;
    setBusy(true);
    let r3;
    try {
      r3 = await a3.logSet(ex, { reps: reps[idx], weightLb: wLb[idx], outcome: "ok" });
    } finally {
      setBusy(false);
    }
    if (!r3.ok) return;
    setPr(r3.isPR ? `${ex.name}${wLb[idx] > 0 ? ` \xB7 ${p3.formatW(wLb[idx], false)}` : ""}` : "");
    const l3 = logged.map((x2, i4) => i4 === idx ? [...x2, { id: r3.id || "", reps: reps[idx], weightLb: wLb[idx], outcome: "ok" }] : x2);
    setLogged(l3);
    setLastSet({ i: idx, id: r3.id || "", outcome: "" });
    moveOn(l3, idx);
  };
  const saveRun = async (d3) => {
    if (!a3.logRun) return false;
    const r3 = await a3.logRun(ex, d3);
    if (!r3.ok) return false;
    const l3 = logged.map((x2, i4) => i4 === idx ? [...x2, { id: r3.id || "", reps: d3.seconds / 60, weightLb: d3.miles ? d3.seconds / d3.miles : 0, miles: d3.miles, outcome: d3.outcome, count: Math.max(1, d3.workDone) }] : x2);
    setLogged(l3);
    setLastSet(null);
    setPr("");
    moveOn(l3, idx);
    return true;
  };
  const rate = async (outcome) => {
    if (!lastSet) return;
    setLastSet({ ...lastSet, outcome });
    setLogged((l3) => l3.map((x2) => x2.map((s3) => s3.id === lastSet.id && s3.id ? { ...s3, outcome } : s3)));
    if (a3.rateSet && lastSet.id) await a3.rateSet(lastSet.id, outcome);
  };
  const undo = async () => {
    if (!lastSet || busy) return;
    setBusy(true);
    const ok = a3.removeSet && lastSet.id ? await a3.removeSet(lastSet.id) : false;
    setBusy(false);
    if (!ok) return;
    setLogged((l3) => l3.map((x2, i4) => i4 === lastSet.i ? x2.filter((s3) => s3.id !== lastSet.id) : x2));
    setIdx(lastSet.i);
    setLastSet(null);
    setPr("");
    setPhase("lift");
  };
  const skipExercise = () => {
    const sk = [...skipped, ex.eid];
    setSkipped(sk);
    setSheet("");
    setReason("");
    const n2 = nextOpen(idx + 1, logged, sk);
    if (n2 == null) {
      setPhase("done");
      return;
    }
    setIdx(n2);
    setPhase("lift");
  };
  const jump = (i4) => {
    setSkipped((s3) => s3.filter((e3) => e3 !== list[i4].eid));
    if (complete(i4) && !list[i4].run) setList((l3) => l3.map((e3, k3) => k3 === i4 ? { ...e3, sets: doneAt(i4) + 1 } : e3));
    setIdx(i4);
    setSheet("");
    setPhase("lift");
  };
  const openSwap = () => {
    setReason("");
    setAlts(null);
    setSheet("swap");
  };
  const pickReason = async (r3) => {
    setReason(r3);
    setAlts(null);
    setAlts(await a3.getAlternatives(ex, r3) || []);
  };
  const doSwap = async (altEid) => {
    if (busy) return;
    setBusy(true);
    const full = await a3.swapExercise(ex, altEid);
    setBusy(false);
    setSheet("");
    if (full && full.length) takeList(full);
  };
  const goLighter = () => {
    setWLb((arr) => arr.map((v3, i4) => i4 !== idx ? v3 : Math.max(0, Math.round(v3 * 0.7 / ex.stepLb) * ex.stepLb)));
    setSheet("");
  };
  const addFinisher = async () => {
    if (busy) return;
    setBusy(true);
    const full = await a3.addFinisher();
    setBusy(false);
    if (!full || full.length <= list.length) return;
    const from = list.length;
    takeList(full, true);
    setFinisherAdded(true);
    const n2 = nextOpen(from, full.map(loggedOf), skipped, full);
    if (n2 != null) {
      setIdx(n2);
      setPhase("lift");
    }
  };
  const recordExs = list.map((e3, i4) => ({ ...e3, isRun: e3.isRun, logged: logged[i4], reps: reps[i4], weightLb: wLb[i4], skipped: isSkipped(e3) }));
  const at = (e3) => list.findIndex((x2) => x2.eid === e3.eid);
  const recordActions = {
    edit: async (e3, id, v3) => {
      const i4 = at(e3), ok = !!a3.editSet && await a3.editSet(list[i4], id, v3);
      if (ok) {
        setLogged((l3) => l3.map((x2, k3) => k3 === i4 ? x2.map((s3) => s3.id === id ? { ...s3, ...v3 } : s3) : x2));
        if (!e3.isRun && i4 === idx) setWLb((w3) => w3.map((x2, k3) => k3 === i4 ? v3.weightLb : x2));
      }
      return ok;
    },
    remove: async (e3, id) => {
      const i4 = at(e3), ok = !!a3.removeSet && await a3.removeSet(id);
      if (ok) {
        setLogged((l3) => l3.map((x2, k3) => k3 === i4 ? x2.filter((s3) => s3.id !== id) : x2));
        if (lastSet && lastSet.id === id) setLastSet(null);
      }
      return ok;
    },
    add: async (e3, v3) => {
      const i4 = at(e3), cur = list[i4];
      if (cur.run) {
        if (!a3.logRun) return false;
        const r4 = await a3.logRun(cur, { seconds: Math.round(v3.reps * 60), miles: v3.miles || 0, outcome: v3.outcome || "ok", workDone: cur.sets, note: v3.note });
        if (r4.ok) setLogged((l3) => l3.map((x2, k3) => k3 === i4 ? [...x2, { id: r4.id || "", ...v3 }] : x2));
        return r4.ok;
      }
      const n2 = doneAt(i4) + 1, r3 = await a3.logSet({ ...cur, sets: Math.max(cur.sets, n2) }, { reps: v3.reps, weightLb: v3.weightLb, outcome: v3.outcome || "ok" });
      if (!r3.ok) return false;
      if (v3.note && a3.editSet && r3.id) await a3.editSet(cur, r3.id, v3);
      if (n2 > cur.sets) setList((l3) => l3.map((x2, k3) => k3 === i4 ? { ...x2, sets: n2 } : x2));
      setLogged((l3) => l3.map((x2, k3) => k3 === i4 ? [...x2, { id: r3.id || "", ...v3 }] : x2));
      return true;
    }
  };
  const elapsed = clockText((Date.now() - startTs.current) / 1e3);
  const REP_UNIT_LABEL = { sec: "seconds", "sec/side": "seconds each side", min: "minutes", reps: "reps" };
  const repLab = ex ? ex.runTempo ? "minutes" : ex.isRun ? "intervals" : REP_UNIT_LABEL[ex.repUnit || "reps"] || "reps" : "reps";
  const R2 = 84, CIRC = 2 * Math.PI * R2;
  const setNo = ex ? Math.min(doneAt(idx) + 1, ex.sets) : 1;
  const left = list.filter((e3, i4) => !complete(i4));
  const plates = ex && !ex.run ? p3.platesFor ? p3.platesFor(wLb[idx], ex) : ex.plateHtml : "";
  const unloaded = ex && (ex.barbell || ex.plateHtml || ex.ladder && ex.ladder.length);
  const afterSet = lastSet ? /* @__PURE__ */ u3("div", { class: "after-set", children: [
    /* @__PURE__ */ u3(FeelRow, { value: lastSet.outcome, coached: p3.coached, onPick: rate, question: "How was that?" }),
    /* @__PURE__ */ u3("div", { class: "k-row", children: [
      /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", disabled: busy, onClick: undo, children: "Undo set" }),
      /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", onClick: () => {
        setEditId(lastSet.id);
        setSheet("record");
      }, children: p3.coached ? "Fix last set" : "Edit sets" })
    ] })
  ] }) : null;
  return /* @__PURE__ */ u3("div", { class: "sp-overlay", role: "dialog", "aria-modal": "true", "aria-label": "Workout session", tabIndex: -1, ref: root, children: [
    /* @__PURE__ */ u3("div", { class: "sp-top", children: [
      /* @__PURE__ */ u3("button", { type: "button", class: "sp-close", "aria-label": "Exit or finish session", onClick: () => setSheet("exit"), children: "\xD7" }),
      /* @__PURE__ */ u3("div", { class: "sp-top-mid", children: /* @__PURE__ */ u3("div", { class: "sp-top-title", children: p3.title }) }),
      /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-sm", onClick: () => {
        setEditId("");
        setSheet("record");
      }, "aria-label": "See every exercise and set", children: "All sets" })
    ] }),
    /* @__PURE__ */ u3("div", { class: "sp-segs", role: "img", "aria-label": `${exDone} of ${list.length} exercises done`, children: list.map((e3, i4) => /* @__PURE__ */ u3("span", { class: `${i4 === idx && phase !== "done" ? "now" : ""} ${isSkipped(e3) ? "skip" : ""}`, children: /* @__PURE__ */ u3("i", { style: `width:${Math.round(100 * Math.min(doneAt(i4), needs(e3)) / needs(e3))}%` }) }, i4)) }),
    phase === "warmup" ? /* @__PURE__ */ u3("div", { class: "sp-main sp-warmup", children: [
      /* @__PURE__ */ u3("div", { class: "sp-kicker", children: "Warm-up" }),
      /* @__PURE__ */ u3("h2", { class: "sp-exname", children: "Get the body ready" }),
      /* @__PURE__ */ u3("div", { class: "sp-wu-list", children: p3.warmup.map((w3, i4) => /* @__PURE__ */ u3("button", { type: "button", "aria-pressed": wuChecked[i4], class: `sp-wu-item ${wuChecked[i4] ? "on" : ""}`, onClick: () => {
        const c3 = wuChecked.slice();
        c3[i4] = !c3[i4];
        setWuChecked(c3);
        a3.toggleWarmup(w3.idx, c3[i4]);
      }, children: [
        /* @__PURE__ */ u3("span", { class: "sp-wu-box", "aria-hidden": "true", children: wuChecked[i4] ? "\u2713" : "" }),
        w3.line
      ] }, w3.idx)) }),
      /* @__PURE__ */ u3("button", { type: "button", class: "sp-log k-pin", onClick: () => setPhase("lift"), children: wuChecked.every(Boolean) ? "Start main work" : "Skip to main work" })
    ] }) : null,
    phase === "lift" && ex && ex.run ? /* @__PURE__ */ u3(RunPlayer, { name: ex.name, plan: ex.run, coached: p3.coached, units, storeKey: `${p3.runKey || "hw5-run"}:${ex.eid}`, note: ex.run.testMiles || ex.run.testMinutes ? ex.note : "", shoes: p3.shoes || [], cue: a3.cue, onSave: saveRun, onSkip: skipExercise, onSwap: ex.group === "main" ? openSwap : void 0 }, ex.eid) : null,
    phase === "lift" && ex && !ex.run ? /* @__PURE__ */ u3("div", { class: "sp-main sp-set", children: [
      /* @__PURE__ */ u3("h2", { class: "sp-exname", children: ex.name }),
      /* @__PURE__ */ u3("button", { type: "button", class: "sp-setno", onClick: () => {
        setEditId("");
        setSheet("record");
      }, children: [
        ex.group === "finisher" ? "Finisher \xB7 " : "",
        "Set ",
        setNo,
        " of ",
        ex.sets
      ] }),
      /* @__PURE__ */ u3("p", { class: "sp-rx", children: p3.coached ? ex.lastLb && !ex.isRun ? "" : ex.cue : `${ex.rx}${ex.restSec ? ` \xB7 rest ${clockText(ex.restSec)}` : ""}` }),
      ex.lastLb && !ex.isRun ? /* @__PURE__ */ u3("p", { class: "sp-last", children: [
        "Last time ",
        p3.formatW(ex.lastLb, false)
      ] }) : null,
      ex.pair ? /* @__PURE__ */ u3("p", { class: "sp-cue", children: "Paired: swap between these two, with a short rest." }) : null,
      ex.note ? /* @__PURE__ */ u3("p", { class: "sp-cue", children: ex.note }) : null,
      /* @__PURE__ */ u3("div", { class: "k-steppers", children: [
        ex.timeOnly ? null : /* @__PURE__ */ u3(Stepper, { name: "load", big: true, value: wLb[idx] === 0 && !ex.isRun ? ex.loadable || unloaded ? "Weight" : "BW" : p3.formatW(wLb[idx], ex.isRun), label: wLb[idx] === 0 && !ex.isRun ? unloaded ? ex.barbell ? "tap + to load the bar" : "tap + for a weight" : ex.loadable ? "tap + for a weight" : "bodyweight" : ex.isRun ? "pace" : "", onStep: (d3) => adj("w", d3), children: plates ? /* @__PURE__ */ u3("div", { class: "sp-plates", dangerouslySetInnerHTML: { __html: plates } }) : null }),
        /* @__PURE__ */ u3(Stepper, { name: "reps", value: String(reps[idx]), label: repLab, onStep: (d3) => adj("r", d3) })
      ] }),
      /* @__PURE__ */ u3("div", { class: "k-row sp-tools", children: [
        ex.howTo.length || ex.videoUrl ? /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", onClick: () => setSheet("info"), children: "How to" }) : null,
        ex.group === "main" ? /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", onClick: openSwap, children: "Swap" }) : null,
        /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", onClick: skipExercise, children: "Skip" })
      ] }),
      /* @__PURE__ */ u3("button", { type: "button", class: "sp-log k-pin", onClick: logCurrent, disabled: busy, children: busy ? "Saving\u2026" : "Log set" })
    ] }) : null,
    phase === "rest" ? /* @__PURE__ */ u3("div", { class: "sp-main sp-rest", children: [
      /* @__PURE__ */ u3("div", { class: "sp-kicker", "aria-live": "polite", children: pr ? `New record: ${pr}` : "Rest" }),
      /* @__PURE__ */ u3("div", { class: "sp-ring-wrap", children: [
        /* @__PURE__ */ u3("svg", { class: "sp-ring", viewBox: "0 0 200 200", "aria-hidden": "true", children: [
          /* @__PURE__ */ u3("circle", { cx: "100", cy: "100", r: R2, class: "sp-ring-track" }),
          /* @__PURE__ */ u3("circle", { cx: "100", cy: "100", r: R2, class: "sp-ring-fill", style: `stroke-dasharray:${CIRC};stroke-dashoffset:${CIRC * (1 - restLeft / restTotal)}` })
        ] }),
        /* @__PURE__ */ u3("div", { class: "sp-ring-time", role: "timer", children: clockText(restLeft) })
      ] }),
      /* @__PURE__ */ u3("p", { class: "sp-rest-next", children: [
        "Next: ",
        ex.name,
        ex.run ? "" : `, set ${setNo} of ${ex.sets}`,
        !ex.run ? /* @__PURE__ */ u3("b", { children: wLb[idx] > 0 && !ex.timeOnly ? `${p3.formatW(wLb[idx], ex.isRun)} \xD7 ${reps[idx]}` : `${reps[idx]} ${repLab}` }) : null
      ] }),
      /* @__PURE__ */ u3("div", { class: "sp-rest-actions", children: [
        /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-tall", onClick: () => {
          restUntil.current = Math.max(Date.now() + 3e3, restUntil.current - 3e4);
        }, children: "\u221230s" }),
        /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-tall k-btn-main", onClick: () => setPhase("lift"), children: "Skip rest" }),
        /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-tall", onClick: () => {
          restUntil.current += 3e4;
          setRestTotal((t3) => t3 + 30);
        }, children: "+30s" })
      ] }),
      afterSet
    ] }) : null,
    phase === "done" ? /* @__PURE__ */ u3("div", { class: "sp-main sp-done", children: [
      /* @__PURE__ */ u3("div", { class: "sp-done-check", "aria-hidden": "true", children: left.length ? `${exDone}/${list.length}` : "\u2713" }),
      /* @__PURE__ */ u3("h2", { class: "sp-exname", children: left.length ? `${exDone} of ${list.length} done` : "Session complete" }),
      /* @__PURE__ */ u3("p", { class: "sp-done-stats", children: [
        pr ? `New record: ${pr} \xB7 ` : "",
        totalLogged,
        " ",
        list.every((e3) => e3.run) ? "logged" : `set${totalLogged !== 1 ? "s" : ""} logged`,
        " \xB7 ",
        elapsed,
        " elapsed"
      ] }),
      left.length ? /* @__PURE__ */ u3("div", { class: "sp-left", children: [
        /* @__PURE__ */ u3("p", { class: "sp-cue", children: "Left to do. Tap one to go back to it." }),
        left.map((e3) => /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", onClick: () => jump(list.indexOf(e3)), children: e3.name }, e3.eid))
      ] }) : null,
      afterSet,
      p3.finisherOffer && !finisherAdded && totalLogged > 0 ? /* @__PURE__ */ u3("button", { type: "button", class: "sp-finisher-btn", onClick: addFinisher, disabled: busy, children: busy ? "Adding\u2026" : p3.finisherOffer }) : null,
      p3.finisherText ? /* @__PURE__ */ u3("p", { class: "sp-cue", children: [
        "Optional finisher: ",
        p3.finisherText
      ] }) : null,
      totalLogged > 0 ? /* @__PURE__ */ u3("button", { type: "button", class: "sp-log k-pin", onClick: () => a3.finish(), children: "Finish session" }) : null,
      /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", onClick: () => a3.exit(), children: "Back to Today" })
    ] }) : null,
    sheet === "info" && ex ? /* @__PURE__ */ u3(Sheet, { title: ex.name, onClose: () => setSheet(""), children: [
      ex.howTo.length ? /* @__PURE__ */ u3("ol", { class: "sp-howto", children: ex.howTo.map((s3, i4) => /* @__PURE__ */ u3("li", { children: s3 }, i4)) }) : /* @__PURE__ */ u3("p", { class: "sp-cue", children: ex.cue || "No written guide for this one yet." }),
      ex.videoUrl ? /* @__PURE__ */ u3("a", { class: "sp-video-link", href: ex.videoUrl, target: "_blank", rel: "noopener noreferrer", children: "Watch video demo" }) : null,
      /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-main", onClick: () => setSheet(""), children: "Back to the set" })
    ] }) : null,
    sheet === "record" ? /* @__PURE__ */ u3(Sheet, { title: "Today's sets", onClose: () => setSheet(""), full: true, children: /* @__PURE__ */ u3(SessionRecord, { exercises: recordExs, units, coached: p3.coached, actions: recordActions, onJump: jump, startOpen: editId }) }) : null,
    sheet === "swap" && ex ? /* @__PURE__ */ u3(Sheet, { title: `Swap ${ex.name}`, onClose: () => setSheet(""), children: reason === "" ? /* @__PURE__ */ u3(S, { children: [
      /* @__PURE__ */ u3("p", { class: "k-sub", children: "Why are you swapping it?" }),
      /* @__PURE__ */ u3("div", { class: "k-stack", children: [
        /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-left", onClick: () => pickReason("taken"), children: "Someone's using it" }),
        /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-left", onClick: () => pickReason("missing"), children: "I don't have it" }),
        /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-left", onClick: () => pickReason("hurts"), children: "It hurts" })
      ] })
    ] }) : /* @__PURE__ */ u3(S, { children: [
      reason === "hurts" ? /* @__PURE__ */ u3("div", { class: "k-note", role: "note", children: [
        /* @__PURE__ */ u3("b", { children: "Stop if the pain is sharp, sudden or getting worse." }),
        " See a professional if it doesn't settle. Otherwise pick what feels fine."
      ] }) : /* @__PURE__ */ u3("p", { class: "k-sub", children: [
        reason === "taken" ? "These work the same muscles." : "These use different equipment.",
        " Sets you've logged stay logged."
      ] }),
      reason === "hurts" && wLb[idx] > 0 && !ex.isRun ? /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-left", onClick: goLighter, children: "Same exercise, about 30% lighter" }) : null,
      alts === null ? /* @__PURE__ */ u3("p", { class: "sp-cue", children: "Finding matches\u2026" }) : alts.length === 0 ? /* @__PURE__ */ u3("p", { class: "sp-cue", children: "No close match for this one." }) : /* @__PURE__ */ u3("div", { class: "sp-swap-list", children: alts.map((alt) => /* @__PURE__ */ u3("button", { type: "button", class: "sp-swap-opt", disabled: busy, onClick: () => doSwap(alt.eid), children: [
        /* @__PURE__ */ u3("span", { class: "sp-swap-name", children: alt.name }),
        alt.tag ? /* @__PURE__ */ u3("span", { class: "sp-swap-tag", children: alt.tag }) : null
      ] }, alt.eid)) }),
      /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", onClick: reason === "hurts" ? skipExercise : () => setSheet(""), children: reason === "hurts" ? "Skip it today" : `Keep ${ex.name}` })
    ] }) }) : null,
    sheet === "exit" ? /* @__PURE__ */ u3(Sheet, { title: "Done for today?", onClose: () => setSheet(""), children: [
      /* @__PURE__ */ u3("p", { class: "k-sub", children: totalLogged > 0 ? `${exDone} of ${list.length} exercises done. Everything you logged is saved.` : "Nothing logged yet. You can come back to this later." }),
      /* @__PURE__ */ u3("div", { class: "k-stack", children: [
        totalLogged > 0 ? /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-main", onClick: () => a3.finish(), children: "Finish & save" }) : null,
        /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", onClick: () => a3.exit(), children: "Leave \u2014 resume later" }),
        /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", onClick: () => setSheet(""), children: "Keep training" })
      ] })
    ] }) : null
  ] });
}
function mountSessionPlayer(container, props) {
  R(/* @__PURE__ */ u3(SessionPlayer, { ...props }), container);
}
function unmountSessionPlayer(container) {
  R(null, container);
}

// src/ui/progress.tsx
var Numbers = ({ title, points }) => /* @__PURE__ */ u3("table", { class: "k-sr", children: [
  /* @__PURE__ */ u3("caption", { children: title }),
  /* @__PURE__ */ u3("tbody", { children: points.map((x2, i4) => /* @__PURE__ */ u3("tr", { children: [
    /* @__PURE__ */ u3("th", { scope: "row", children: x2.label }),
    /* @__PURE__ */ u3("td", { children: x2.text })
  ] }, i4)) })
] });
function LineChart(p3) {
  const n2 = p3.points.length, [sel, setSel] = d2(-1);
  if (n2 < 2) return null;
  const W = 320, H2 = p3.height || 160, L2 = 6, R2 = 6, T3 = 26, B3 = 22, vals = p3.points.map((x3) => x3.value).concat(p3.target ? [p3.target.value] : []);
  const lo = Math.min(...vals), hi = Math.max(...vals), pad = (hi - lo || Math.abs(hi) * 0.1 || 1) * 0.12;
  const x2 = (i4) => L2 + i4 / (n2 - 1) * (W - L2 - R2), y3 = (v3) => {
    const f4 = (v3 - lo + pad) / (hi - lo + 2 * pad);
    return T3 + (p3.flip ? f4 : 1 - f4) * (H2 - T3 - B3);
  };
  const cur = sel >= 0 && sel < n2 ? sel : n2 - 1, at = p3.points[cur], cx = x2(cur);
  const pick = (e3) => {
    const b2 = e3.currentTarget.getBoundingClientRect();
    setSel(Math.max(0, Math.min(n2 - 1, Math.round(((e3.clientX - b2.left) / b2.width * W - L2) / (W - L2 - R2) * (n2 - 1)))));
  };
  const anchor = cx < 70 ? "start" : cx > W - 70 ? "end" : "middle";
  return /* @__PURE__ */ u3("div", { class: "pg-chart", children: [
    /* @__PURE__ */ u3("svg", { viewBox: `0 0 ${W} ${H2}`, role: "img", "aria-label": `${p3.title}. From ${p3.points[0].text} to ${p3.points[n2 - 1].text}.`, onPointerDown: pick, onPointerMove: pick, onPointerLeave: () => setSel(-1), children: [
      /* @__PURE__ */ u3("line", { class: "pg-base", x1: L2, x2: W - R2, y1: H2 - B3, y2: H2 - B3 }),
      p3.target ? /* @__PURE__ */ u3(S, { children: [
        /* @__PURE__ */ u3("line", { class: "pg-target", x1: L2, x2: W - R2, y1: y3(p3.target.value), y2: y3(p3.target.value) }),
        /* @__PURE__ */ u3("text", { class: "pg-lab", x: L2, y: y3(p3.target.value) - 6, children: p3.target.text })
      ] }) : null,
      /* @__PURE__ */ u3("polyline", { style: `stroke:var(--${p3.color || "accent"})`, class: "pg-line", points: p3.points.map((q2, i4) => `${x2(i4)},${y3(q2.value)}`).join(" ") }),
      sel >= 0 ? /* @__PURE__ */ u3("line", { class: "pg-cross", x1: cx, x2: cx, y1: T3, y2: H2 - B3 }) : null,
      /* @__PURE__ */ u3("circle", { style: `fill:var(--${p3.color || "accent"})`, class: "pg-dot", cx, cy: y3(at.value), r: "5" }),
      sel >= 0 ? /* @__PURE__ */ u3("text", { class: "pg-val", x: cx, y: 14, "text-anchor": anchor, children: at.text }) : null,
      /* @__PURE__ */ u3("text", { class: "pg-lab", x: sel >= 0 ? cx : L2, y: H2 - 5, "text-anchor": sel >= 0 ? anchor : "start", children: sel >= 0 ? at.label : p3.points[0].label }),
      sel < 0 ? /* @__PURE__ */ u3("text", { class: "pg-lab", x: W - R2, y: H2 - 5, "text-anchor": "end", children: p3.points[n2 - 1].label }) : null
    ] }),
    /* @__PURE__ */ u3(Numbers, { title: p3.title, points: p3.points })
  ] });
}
function BarChart(p3) {
  const [sel, setSel] = d2(-1), max = Math.max(p3.plan || 0, ...p3.points.map((x2) => x2.value)) || 1, cur = sel >= 0 ? sel : p3.points.length - 1;
  return /* @__PURE__ */ u3("div", { class: "pg-chart", children: [
    /* @__PURE__ */ u3("p", { class: "pg-read", "aria-live": "polite", children: [
      p3.points[cur].label,
      ": ",
      /* @__PURE__ */ u3("b", { children: p3.points[cur].text })
    ] }),
    /* @__PURE__ */ u3("div", { class: "pg-bars", style: `height:${p3.height || 96}px`, onPointerLeave: () => setSel(-1), children: [
      p3.plan ? /* @__PURE__ */ u3("i", { class: "pg-plan", style: `bottom:${p3.plan / max * 100}%`, "aria-hidden": "true" }) : null,
      p3.points.map((x2, i4) => /* @__PURE__ */ u3("button", { type: "button", "aria-label": `${x2.label}: ${x2.text}`, class: i4 === cur ? "on" : "", onPointerEnter: () => setSel(i4), onFocus: () => setSel(i4), onClick: () => setSel(i4), children: /* @__PURE__ */ u3("i", { style: `height:${x2.value ? Math.max(4, x2.value / max * 100) : 0}%;background:var(--${p3.color || "accent"})` }) }, i4))
    ] }),
    /* @__PURE__ */ u3("div", { class: "pg-axis", "aria-hidden": "true", children: [
      /* @__PURE__ */ u3("span", { children: p3.points[0].label }),
      /* @__PURE__ */ u3("span", { children: p3.points[p3.points.length - 1].label })
    ] })
  ] });
}
function LiftRow({ l: l3, coached }) {
  const [open, setOpen] = d2(false);
  return /* @__PURE__ */ u3("div", { class: "pg-lift", children: [
    /* @__PURE__ */ u3("button", { type: "button", class: "pg-row", "aria-expanded": open, onClick: () => setOpen(!open), children: [
      /* @__PURE__ */ u3("span", { class: "pg-row-name", children: l3.name }),
      /* @__PURE__ */ u3("span", { class: "pg-row-val", children: [
        l3.now,
        /* @__PURE__ */ u3("small", { class: l3.dir > 0 ? "up" : l3.dir < 0 ? "down" : "", children: l3.change })
      ] }),
      /* @__PURE__ */ u3("span", { class: "pg-chev", "aria-hidden": "true", children: open ? "\u2212" : "+" })
    ] }),
    open ? /* @__PURE__ */ u3("div", { class: "pg-open", children: [
      /* @__PURE__ */ u3(LineChart, { title: `${l3.name}, estimated one-rep max`, points: l3.points, height: 130 }),
      /* @__PURE__ */ u3("p", { class: "k-sub", children: [
        "Best set: ",
        l3.best,
        coached ? "" : ` \xB7 est. 1RM ${l3.now}`
      ] }),
      /* @__PURE__ */ u3("ul", { class: "pg-recent", children: l3.recent.map((r3, i4) => /* @__PURE__ */ u3("li", { children: [
        /* @__PURE__ */ u3("span", { children: r3.date }),
        /* @__PURE__ */ u3("span", { children: r3.text })
      ] }, i4)) })
    ] }) : null
  ] });
}
function Progress(p3) {
  const g2 = p3.goal, r3 = p3.run;
  return /* @__PURE__ */ u3("div", { class: "pg", children: [
    /* @__PURE__ */ u3("header", { class: `pg-answer ${p3.answer.tone}`, children: [
      /* @__PURE__ */ u3("p", { children: "Am I improving?" }),
      /* @__PURE__ */ u3("h1", { children: p3.answer.text }),
      p3.answer.detail ? /* @__PURE__ */ u3("p", { class: "pg-detail", children: p3.answer.detail }) : null
    ] }),
    g2 ? /* @__PURE__ */ u3("section", { class: "pg-card", "aria-label": "Main goal", children: [
      /* @__PURE__ */ u3("h2", { children: g2.name }),
      /* @__PURE__ */ u3("p", { class: "pg-big", children: [
        g2.value,
        /* @__PURE__ */ u3("small", { children: g2.unit })
      ] }),
      /* @__PURE__ */ u3("p", { class: "k-sub", children: g2.line }),
      /* @__PURE__ */ u3(LineChart, { title: g2.name, points: g2.points, target: g2.target, color: "gold", flip: g2.lowerIsBetter }),
      /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-sm", onClick: p3.actions.setGoal, children: "Change goal" })
    ] }) : /* @__PURE__ */ u3("section", { class: "pg-card", children: [
      /* @__PURE__ */ u3("h2", { children: "Pick a target" }),
      /* @__PURE__ */ u3("p", { class: "k-sub", children: "Set a number to aim for and we'll tell you when you're likely to get there." }),
      /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", onClick: p3.actions.setGoal, children: "Set a goal" })
    ] }),
    p3.insights.map((i4) => /* @__PURE__ */ u3("section", { class: "pg-note", children: [
      /* @__PURE__ */ u3("h2", { children: i4.title }),
      /* @__PURE__ */ u3("p", { class: "k-sub", children: i4.body }),
      i4.action ? /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-sm", onClick: () => p3.actions.insight(i4.action.hash), children: i4.action.label }) : null
    ] }, i4.k)),
    p3.lifts.length ? /* @__PURE__ */ u3("section", { class: "pg-sec", children: [
      /* @__PURE__ */ u3("h2", { children: "Lifts" }),
      /* @__PURE__ */ u3("p", { class: "k-sub", children: p3.coached ? "The most we think you could lift once, and how it's changed." : "Estimated 1RM and change over the last 8 weeks." }),
      p3.lifts.map((l3) => /* @__PURE__ */ u3(LiftRow, { l: l3, coached: p3.coached }, l3.eid))
    ] }) : null,
    r3 ? /* @__PURE__ */ u3("section", { class: "pg-sec", children: [
      /* @__PURE__ */ u3("h2", { children: "Running" }),
      /* @__PURE__ */ u3(BarChart, { title: "Distance each week", points: r3.miles, color: "ice" }),
      r3.pace.length > 1 ? /* @__PURE__ */ u3(S, { children: [
        /* @__PURE__ */ u3("h3", { children: [
          "Easy pace: ",
          r3.paceNow
        ] }),
        r3.paceChange ? /* @__PURE__ */ u3("p", { class: "k-sub", children: r3.paceChange }) : null,
        /* @__PURE__ */ u3(LineChart, { title: "Easy pace", points: r3.pace, color: "ice", height: 120, flip: true })
      ] }) : /* @__PURE__ */ u3("p", { class: "k-sub", children: "Log an easy run in two different weeks to see your pace." }),
      /* @__PURE__ */ u3("details", { class: "pg-more", children: [
        /* @__PURE__ */ u3("summary", { children: "Your training paces" }),
        /* @__PURE__ */ u3("ul", { class: "pg-recent", children: r3.zones.map((z3) => /* @__PURE__ */ u3("li", { children: [
          /* @__PURE__ */ u3("span", { children: z3.name }),
          /* @__PURE__ */ u3("span", { children: z3.pace })
        ] }, z3.name)) }),
        /* @__PURE__ */ u3("p", { class: "k-sub", children: r3.zoneFrom })
      ] }),
      /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", onClick: p3.actions.logTest, children: "Log a fitness test" })
    ] }) : null,
    /* @__PURE__ */ u3("section", { class: "pg-sec", children: [
      /* @__PURE__ */ u3("h2", { children: "Consistency" }),
      /* @__PURE__ */ u3("p", { class: "k-sub", children: [
        p3.thisWeek,
        " of ",
        p3.planned,
        " planned day",
        p3.planned === 1 ? "" : "s",
        " this week. Rest days don't count against you."
      ] }),
      /* @__PURE__ */ u3(BarChart, { title: "Training days each week", points: p3.weeks, plan: p3.planned, color: "mint", height: 72 })
    ] }),
    p3.volume.some((v3) => v3.value) ? /* @__PURE__ */ u3("details", { class: "pg-more", children: [
      /* @__PURE__ */ u3("summary", { children: "Weekly lifting volume" }),
      /* @__PURE__ */ u3(BarChart, { title: `Total ${p3.volumeUnit} lifted each week`, points: p3.volume })
    ] }) : null
  ] });
}
function History(p3) {
  const [q2, setQ] = d2(p3.query || ""), [n2, setN] = d2(8), [add, setAdd] = d2(false), [d3, setD] = d2("");
  const s3 = q2.trim().toLowerCase(), hits = s3 ? p3.history.filter((h3) => h3.find.includes(s3)) : p3.history;
  return /* @__PURE__ */ u3("section", { class: "pg-sec", id: "prog-history", children: [
    /* @__PURE__ */ u3("h2", { children: "Workout history" }),
    /* @__PURE__ */ u3("p", { class: "k-sub", children: "Open a day to fix, add or delete sets." }),
    (p3.repairs || []).length ? /* @__PURE__ */ u3("div", { class: "pg-fix", role: "group", "aria-label": "Entries to check", children: [
      /* @__PURE__ */ u3("b", { children: p3.repairs.length === 1 ? "One entry looks wrong" : `${p3.repairs.length} entries look wrong` }),
      p3.repairs.slice(0, 5).map((r3) => /* @__PURE__ */ u3("div", { class: "pg-fix-item", children: [
        /* @__PURE__ */ u3("p", { children: r3.text }),
        /* @__PURE__ */ u3("div", { class: "k-row", children: [
          /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-sm", onClick: () => p3.actions.repair(r3.key, false), children: r3.fix }),
          r3.date <= p3.today ? /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-sm", onClick: () => p3.actions.openDay(r3.date), children: "Open day" }) : null,
          /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-sm", onClick: () => p3.actions.repair(r3.key, true), children: "It's right" })
        ] })
      ] }, r3.key))
    ] }) : null,
    p3.history.length > 8 || q2 ? /* @__PURE__ */ u3("input", { class: "pg-search", type: "search", "aria-label": "Search workouts", placeholder: "Search exercise or date", value: q2, onInput: (e3) => setQ(e3.target.value) }) : null,
    hits.slice(0, n2).map((h3) => /* @__PURE__ */ u3("button", { type: "button", class: "pg-row", onClick: () => p3.actions.openDay(h3.date), children: [
      /* @__PURE__ */ u3("span", { class: "pg-row-name", children: [
        h3.label,
        /* @__PURE__ */ u3("small", { children: h3.what })
      ] }),
      /* @__PURE__ */ u3("span", { class: "pg-row-val", children: /* @__PURE__ */ u3("small", { children: h3.count }) }),
      /* @__PURE__ */ u3("span", { class: "pg-chev", "aria-hidden": "true", children: "\u203A" })
    ] }, h3.date)),
    !hits.length ? /* @__PURE__ */ u3("p", { class: "k-sub", children: q2 ? "No workouts match." : "No workouts yet." }) : null,
    /* @__PURE__ */ u3("div", { class: "k-row", children: [
      hits.length > n2 ? /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", onClick: () => setN(n2 + 30), children: "Show more" }) : null,
      add ? /* @__PURE__ */ u3(S, { children: [
        /* @__PURE__ */ u3("label", { class: "k-field", children: [
          "Day",
          /* @__PURE__ */ u3("input", { type: "date", max: p3.today, value: d3, onInput: (e3) => setD(e3.target.value) })
        ] }),
        /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", disabled: !d3 || d3 > p3.today, onClick: () => p3.actions.openDay(d3), children: "Open" })
      ] }) : /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", onClick: () => setAdd(true), children: "Add a past workout" })
    ] })
  ] });
}
function mountProgress(c3, p3) {
  R(/* @__PURE__ */ u3(Progress, { ...p3 }), c3);
}
function mountHistory(c3, p3) {
  R(/* @__PURE__ */ u3(History, { ...p3 }), c3);
}
function GoalSheet(p3) {
  const [id, setId] = d2(p3.current || p3.options[0].id), o3 = p3.options.find((x2) => x2.id === id) || p3.options[0];
  const [v3, setV] = d2({}), [err, setErr] = d2("");
  return /* @__PURE__ */ u3(Sheet, { title: "Your main goal", onClose: p3.onClose, children: [
    /* @__PURE__ */ u3("div", { class: "k-stack", role: "radiogroup", "aria-label": "Goal", children: p3.options.map((x2) => /* @__PURE__ */ u3("button", { type: "button", role: "radio", "aria-checked": x2.id === id, class: `k-btn k-btn-left pg-pick ${x2.id === id ? "on" : ""}`, onClick: () => {
      setId(x2.id);
      setErr("");
    }, children: x2.label }, x2.id)) }),
    /* @__PURE__ */ u3("label", { class: "k-field k-field-big", children: [
      o3.hint,
      /* @__PURE__ */ u3("input", { type: "text", inputMode: o3.clock ? "text" : "decimal", placeholder: o3.clock ? "25:00" : "", value: v3[id] ?? o3.value, onInput: (e3) => setV({ ...v3, [id]: e3.target.value }) }, o3.id)
    ] }),
    err ? /* @__PURE__ */ u3("p", { class: "k-err", role: "alert", children: err }) : null,
    /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-main", onClick: () => setErr(p3.onSave(id, v3[id] ?? o3.value) || ""), children: "Save goal" })
  ] });
}
function mountGoalSheet(c3, p3) {
  R(/* @__PURE__ */ u3(GoalSheet, { ...p3 }), c3);
}
var TESTS = [["mile", "1 mile"], ["fivek", "5K"], ["cooper", "12 minutes"]];
function TestSheet(p3) {
  const [kind, setKind] = d2("mile"), [v3, setV] = d2(""), [err, setErr] = d2("");
  return /* @__PURE__ */ u3(Sheet, { title: "Log a fitness test", onClose: p3.onClose, children: [
    /* @__PURE__ */ u3("p", { class: "k-sub", children: "Enter a hard effort you've just done. It resets your training paces." }),
    /* @__PURE__ */ u3("div", { class: "k-seg", role: "radiogroup", "aria-label": "Test", children: TESTS.map(([id, label]) => /* @__PURE__ */ u3("button", { type: "button", role: "radio", "aria-checked": id === kind, class: id === kind ? "on" : "", onClick: () => {
      setKind(id);
      setV("");
      setErr("");
    }, children: label }, id)) }),
    /* @__PURE__ */ u3("label", { class: "k-field k-field-big", children: [
      kind === "cooper" ? `Distance covered (${p3.distUnit})` : "Time (minutes:seconds)",
      /* @__PURE__ */ u3("input", { type: "text", inputMode: kind === "cooper" ? "decimal" : "text", placeholder: kind === "cooper" ? "1.5" : kind === "mile" ? "8:00" : "25:00", value: v3, onInput: (e3) => setV(e3.target.value) })
    ] }),
    err ? /* @__PURE__ */ u3("p", { class: "k-err", role: "alert", children: err }) : null,
    /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-main", onClick: () => setErr(p3.onSave(kind, v3) || ""), children: "Save and set my paces" })
  ] });
}
function mountTestSheet(c3, p3) {
  R(/* @__PURE__ */ u3(TestSheet, { ...p3 }), c3);
}

// src/ui/coach-card.tsx
function Insight({ ins, onAction }) {
  const [openWhy, setOpenWhy] = d2(false);
  return /* @__PURE__ */ u3("div", { class: `coach-ins coach-${ins.tone}`, children: [
    /* @__PURE__ */ u3("span", { class: "coach-dot", "aria-hidden": "true" }),
    /* @__PURE__ */ u3("div", { class: "coach-ins-main", children: [
      /* @__PURE__ */ u3("div", { class: "coach-ins-title", children: ins.title }),
      /* @__PURE__ */ u3("div", { class: "coach-ins-body", children: ins.body }),
      openWhy && ins.why ? /* @__PURE__ */ u3("div", { class: "coach-why", children: ins.why }) : null,
      /* @__PURE__ */ u3("div", { class: "coach-ins-row", children: [
        ins.action ? /* @__PURE__ */ u3("button", { type: "button", class: "coach-action", onClick: () => onAction(ins.action.hash), children: ins.action.label }) : null,
        ins.why ? /* @__PURE__ */ u3("button", { type: "button", class: "coach-whybtn", "aria-expanded": openWhy, onClick: () => setOpenWhy(!openWhy), children: openWhy ? "Hide why" : "Why?" }) : null
      ] })
    ] })
  ] });
}
function CoachCard(p3) {
  return /* @__PURE__ */ u3("div", { class: "card coach-card section", children: [
    /* @__PURE__ */ u3("div", { class: "coach-kicker", children: "Coach" }),
    /* @__PURE__ */ u3("div", { class: "coach-headline", children: p3.headline }),
    /* @__PURE__ */ u3("div", { class: "coach-sub", children: p3.sub }),
    p3.insights.length ? /* @__PURE__ */ u3("div", { class: "coach-list", children: p3.insights.map((ins) => /* @__PURE__ */ u3(Insight, { ins, onAction: p3.onAction }, ins.k)) }) : /* @__PURE__ */ u3("p", { class: "coach-empty", children: "Log a few sessions and I'll start spotting trends \u2014 plateaus, pace, and what to change." })
  ] });
}
function mountCoachCard(container, props) {
  R(/* @__PURE__ */ u3(CoachCard, { ...props }), container);
}

// src/ui/session-summary.tsx
function SessionSummary(p3) {
  return /* @__PURE__ */ u3("div", { class: "ss-overlay", role: "dialog", "aria-modal": "true", "aria-labelledby": "ss-title", onClick: (e3) => {
    if (e3.target === e3.currentTarget) p3.onClose();
  }, children: /* @__PURE__ */ u3("div", { class: "ss-card", children: [
    /* @__PURE__ */ u3("button", { type: "button", class: "ss-close", "aria-label": "Close", onClick: () => p3.onClose(), children: "\xD7" }),
    /* @__PURE__ */ u3("div", { class: "ss-kicker", children: "Session complete" }),
    /* @__PURE__ */ u3("div", { class: "ss-date", id: "ss-title", children: p3.dateLabel }),
    /* @__PURE__ */ u3("div", { class: "ss-hero", children: [
      /* @__PURE__ */ u3("div", { class: "ss-hero-num", children: p3.volume }),
      /* @__PURE__ */ u3("div", { class: "ss-hero-lbl", children: p3.volumeUnit })
    ] }),
    /* @__PURE__ */ u3("div", { class: "ss-stats", children: p3.stats.map((s3) => /* @__PURE__ */ u3("div", { class: "ss-stat" + (s3.accent ? " ss-stat-accent" : ""), children: [
      /* @__PURE__ */ u3("div", { class: "ss-stat-val", children: s3.value }),
      /* @__PURE__ */ u3("div", { class: "ss-stat-lbl", children: s3.label })
    ] }, s3.label)) }),
    p3.prs.length ? /* @__PURE__ */ u3("div", { class: "ss-section ss-prs", children: [
      /* @__PURE__ */ u3("div", { class: "ss-section-lbl", children: "New bests" }),
      p3.prs.map((pr, i4) => /* @__PURE__ */ u3("div", { class: "ss-pr-row", children: [
        /* @__PURE__ */ u3("span", { class: "ss-pr-name", children: pr.name }),
        /* @__PURE__ */ u3("span", { class: "ss-pr-detail", children: pr.detail })
      ] }, i4))
    ] }) : null,
    p3.runLabel ? /* @__PURE__ */ u3("div", { class: "ss-line", children: [
      /* @__PURE__ */ u3("span", { class: "ss-line-lbl", children: "Cardio" }),
      /* @__PURE__ */ u3("span", { class: "ss-line-val", children: p3.runLabel })
    ] }) : null,
    (p3.watch || []).map((w3) => /* @__PURE__ */ u3("div", { class: "ss-line", children: [
      /* @__PURE__ */ u3("span", { class: "ss-line-lbl", children: "Watch" }),
      /* @__PURE__ */ u3("span", { class: "ss-line-val", children: w3 })
    ] }, w3)),
    p3.feelLabel ? /* @__PURE__ */ u3("div", { class: "ss-line", children: [
      /* @__PURE__ */ u3("span", { class: "ss-line-lbl", children: "Felt" }),
      /* @__PURE__ */ u3("span", { class: "ss-line-val", children: p3.feelLabel })
    ] }) : null,
    /* @__PURE__ */ u3("div", { class: "ss-section", children: [
      /* @__PURE__ */ u3("div", { class: "ss-section-lbl", children: "Muscles worked" }),
      /* @__PURE__ */ u3("div", { class: "ss-anatomy", dangerouslySetInnerHTML: { __html: p3.anatomyHtml } })
    ] }),
    p3.adaptationApplied ? /* @__PURE__ */ u3("p", { class: "ss-adapt", children: "Your next targets are updated." }) : null,
    /* @__PURE__ */ u3("div", { class: "ss-actions", children: [
      /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-cta btn-block", onClick: () => p3.onClose(), children: "Done" }),
      /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-secondary-solid btn-block", onClick: () => p3.onViewLog(), children: "See your sets" }),
      p3.onAddHealth ? /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-secondary-solid btn-block", onClick: () => p3.onAddHealth(), "aria-label": "Add from Apple Health", children: "Apple Health" }) : null
    ] })
  ] }) });
}
function mountSessionSummary(container, props) {
  R(/* @__PURE__ */ u3(SessionSummary, { ...props }), container);
}

// src/ui/personal-records.tsx
function PersonalRecords(p3) {
  return /* @__PURE__ */ u3("div", { class: "pr-board card dash-span-full", children: [
    /* @__PURE__ */ u3("div", { class: "card-h", children: [
      /* @__PURE__ */ u3("h2", { children: "Personal records" }),
      /* @__PURE__ */ u3("span", { class: "badge badge-fire", children: "e1RM" })
    ] }),
    /* @__PURE__ */ u3("div", { class: "pr-total", children: [
      /* @__PURE__ */ u3("div", { class: "pr-total-num", children: p3.totalHas ? p3.total : "\u2014" }),
      /* @__PURE__ */ u3("div", { class: "pr-total-lbl", children: [
        p3.unit,
        " \xB7 Big 3 estimated total"
      ] })
    ] }),
    /* @__PURE__ */ u3("div", { class: "pr-big3", children: p3.big3.map((b2) => /* @__PURE__ */ u3("div", { class: "pr-lift" + (b2.has ? "" : " pr-lift-empty"), children: [
      /* @__PURE__ */ u3("div", { class: "pr-lift-label", children: b2.label }),
      /* @__PURE__ */ u3("div", { class: "pr-lift-e1rm", children: [
        b2.has ? b2.e1rm : "\u2014",
        b2.has ? /* @__PURE__ */ u3("span", { class: "pr-unit", children: p3.unit }) : null
      ] }),
      /* @__PURE__ */ u3("div", { class: "pr-lift-set", children: b2.set }),
      b2.date ? /* @__PURE__ */ u3("div", { class: "pr-lift-date", children: b2.date }) : null
    ] }, b2.label)) }),
    p3.others.length ? /* @__PURE__ */ u3("div", { class: "pr-others", children: [
      /* @__PURE__ */ u3("div", { class: "pr-others-lbl", children: "More lifts" }),
      p3.others.map((o3, i4) => /* @__PURE__ */ u3("div", { class: "pr-row", children: [
        /* @__PURE__ */ u3("span", { class: "pr-row-name", children: o3.name }),
        /* @__PURE__ */ u3("span", { class: "pr-row-meta", children: [
          /* @__PURE__ */ u3("b", { children: [
            o3.e1rm,
            " ",
            p3.unit
          ] }),
          " \xB7 ",
          o3.set
        ] })
      ] }, i4))
    ] }) : null
  ] });
}
function mountPersonalRecords(container, props) {
  R(/* @__PURE__ */ u3(PersonalRecords, { ...props }), container);
}

// src/ui/strength-progress.tsx
function Sparkline({ points }) {
  const W = 100, H2 = 32, P3 = 3;
  const min = Math.min(...points), max = Math.max(...points), range = max - min || 1;
  const X = (i4) => P3 + (points.length < 2 ? 0 : i4 / (points.length - 1) * (W - 2 * P3));
  const Y = (v3) => P3 + (1 - (v3 - min) / range) * (H2 - 2 * P3);
  const line = points.map((v3, i4) => `${X(i4).toFixed(2)},${Y(v3).toFixed(2)}`).join(" ");
  const area = `${X(0).toFixed(2)},${H2 - P3} ${line} ${X(points.length - 1).toFixed(2)},${H2 - P3}`;
  return /* @__PURE__ */ u3("svg", { class: "sp-spark", viewBox: `0 0 ${W} ${H2}`, preserveAspectRatio: "none", "aria-hidden": "true", children: [
    /* @__PURE__ */ u3("polygon", { class: "sp-spark-area", points: area }),
    /* @__PURE__ */ u3("polyline", { class: "sp-spark-line", points: line }),
    /* @__PURE__ */ u3("circle", { class: "sp-spark-dot", cx: X(points.length - 1), cy: Y(points[points.length - 1]), r: "2" })
  ] });
}
function StrengthProgress(p3) {
  const lifts = p3.lifts.filter((l3) => l3.has);
  return /* @__PURE__ */ u3("div", { class: "sp-board card dash-span-full", children: [
    /* @__PURE__ */ u3("div", { class: "card-h", children: [
      /* @__PURE__ */ u3("h2", { children: "Strength progress" }),
      /* @__PURE__ */ u3("span", { class: "badge badge-ice", children: "e1RM" })
    ] }),
    lifts.length ? /* @__PURE__ */ u3("div", { class: "sp-lifts", children: lifts.map((l3) => /* @__PURE__ */ u3("div", { class: "sp-lift", children: [
      /* @__PURE__ */ u3("div", { class: "sp-lift-head", children: [
        /* @__PURE__ */ u3("span", { class: "sp-lift-label", children: l3.label }),
        /* @__PURE__ */ u3("span", { class: "sp-lift-cur", children: [
          l3.current,
          /* @__PURE__ */ u3("span", { class: "sp-unit", children: [
            " ",
            p3.unit
          ] })
        ] }),
        l3.deltaPct !== 0 ? /* @__PURE__ */ u3("span", { class: "sp-delta " + (l3.deltaPct > 0 ? "up" : "down"), children: [
          l3.deltaPct > 0 ? "\u25B2" : "\u25BC",
          " ",
          Math.abs(l3.deltaPct),
          "%"
        ] }) : null
      ] }),
      /* @__PURE__ */ u3(Sparkline, { points: l3.points })
    ] }, l3.label)) }) : /* @__PURE__ */ u3("p", { class: "sp-empty", children: "Log a main lift across two sessions to see your trend." }),
    p3.volumeBars.length ? /* @__PURE__ */ u3("div", { class: "sp-vol-section", children: [
      /* @__PURE__ */ u3("div", { class: "sp-section-lbl", children: [
        "Weekly volume \xB7 ",
        p3.unit
      ] }),
      /* @__PURE__ */ u3("div", { class: "sp-vol", children: p3.volumeBars.map((b2, i4) => /* @__PURE__ */ u3("div", { class: "sp-vol-col-wrap", title: `${b2.week}: ${b2.value.toLocaleString()} ${p3.unit}`, children: [
        /* @__PURE__ */ u3("div", { class: "sp-vol-col", style: `height:${p3.volumeMax > 0 ? Math.max(3, b2.value / p3.volumeMax * 100) : 3}%` }),
        /* @__PURE__ */ u3("div", { class: "sp-vol-x", children: b2.week })
      ] }, i4)) })
    ] }) : null
  ] });
}
function mountStrengthProgress(container, props) {
  R(/* @__PURE__ */ u3(StrengthProgress, { ...props }), container);
}

// src/ui/confirm.tsx
function Ask(p3) {
  const [v3, setV] = d2(p3.input ? p3.input.value : "");
  return /* @__PURE__ */ u3(Sheet, { title: p3.title, onClose: () => p3.onDone(null), children: /* @__PURE__ */ u3("form", { onSubmit: (e3) => {
    e3.preventDefault();
    p3.onDone(p3.input ? v3 : true);
  }, children: [
    p3.html ? /* @__PURE__ */ u3("p", { class: "k-sub", dangerouslySetInnerHTML: { __html: p3.html } }) : null,
    p3.input ? /* @__PURE__ */ u3("label", { class: "k-field", children: [
      p3.input.label,
      /* @__PURE__ */ u3("input", { type: "text", autocomplete: "off", value: v3, onInput: (e3) => setV(e3.target.value) })
    ] }) : null,
    /* @__PURE__ */ u3("div", { class: "k-stack ask-actions", children: [
      /* @__PURE__ */ u3("button", { type: "submit", class: "k-btn k-btn-main", children: p3.confirm }),
      /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", "data-act": "cancel", onClick: () => p3.onDone(null), children: p3.cancel })
    ] })
  ] }) });
}
function mountAsk(c3, p3) {
  R(/* @__PURE__ */ u3(Ask, { ...p3 }), c3);
}

// src/ui/body-photos.tsx
function Shot({ p: p3, date, dates, pick, name: name2 }) {
  const [src, setSrc] = d2(null);
  y2(() => {
    let on = true, u4 = "";
    setSrc(null);
    p3.url(date).then((x2) => {
      u4 = x2;
      if (on) setSrc(x2);
      else if (x2) URL.revokeObjectURL(x2);
    });
    return () => {
      on = false;
      if (u4) URL.revokeObjectURL(u4);
    };
  }, [date]);
  return /* @__PURE__ */ u3("figure", { class: "ph-shot", children: [
    src ? /* @__PURE__ */ u3("img", { src, alt: `Body photo from ${p3.label(date)}` }) : /* @__PURE__ */ u3("div", { class: "ph-empty", children: src === "" ? "Can't open this photo" : "Loading\u2026" }),
    /* @__PURE__ */ u3("figcaption", { children: /* @__PURE__ */ u3("label", { class: "k-field", children: [
      name2,
      /* @__PURE__ */ u3("select", { value: date, onChange: (e3) => pick(e3.target.value), children: dates.map((d3) => /* @__PURE__ */ u3("option", { value: d3, selected: d3 === date, children: p3.label(d3) }, d3)) })
    ] }) })
  ] });
}
function BodyPhotos(p3) {
  const [dates, setDates] = d2(null), [a3, setA] = d2(""), [b2, setB] = d2(""), [msg, setMsg] = d2("");
  const load = async (latest = false) => {
    const d3 = await p3.dates();
    setDates(d3);
    setA((x2) => d3.includes(x2) ? x2 : d3[0] || "");
    setB((x2) => !latest && d3.includes(x2) ? x2 : d3[d3.length - 1] || "");
  };
  y2(() => {
    load().catch(() => setDates([]));
  }, []);
  const add = async (e3) => {
    const el = e3.target, f4 = el.files && el.files[0];
    if (!f4) return;
    setMsg("Saving\u2026");
    const ok = await p3.add(f4).catch(() => false);
    setMsg(ok ? "Saved on this device." : "That photo didn't save.");
    el.value = "";
    load(true);
  };
  if (!dates) return null;
  return /* @__PURE__ */ u3("div", { class: "ph", children: [
    /* @__PURE__ */ u3("p", { class: "k-sub", children: "Photos stay on this device. They aren't uploaded or backed up, and clearing the browser's data deletes them. One photo a day." }),
    dates.length ? /* @__PURE__ */ u3("div", { class: "ph-pair", children: [
      dates.length > 1 ? /* @__PURE__ */ u3(Shot, { p: p3, date: a3, dates, pick: setA, name: "Before" }) : null,
      /* @__PURE__ */ u3(Shot, { p: p3, date: b2, dates, pick: setB, name: dates.length > 1 ? "After" : "Photo" })
    ] }) : null,
    /* @__PURE__ */ u3("label", { class: "k-btn ph-add", children: [
      dates.length ? "Add today's photo" : "Add your first photo",
      /* @__PURE__ */ u3("input", { type: "file", accept: "image/*", onChange: add })
    ] }),
    dates.length ? /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-danger", onClick: async () => {
      if (await p3.remove(b2)) {
        setMsg("Photo deleted.");
        load();
      }
    }, children: [
      "Delete the ",
      p3.label(b2),
      " photo"
    ] }) : null,
    /* @__PURE__ */ u3("p", { class: "k-sub", role: "status", children: msg })
  ] });
}
function mountBodyPhotos(c3, p3) {
  R(/* @__PURE__ */ u3(BodyPhotos, { ...p3 }), c3);
}

// src/ui/achievements.tsx
function AchievementsWall(p3) {
  return /* @__PURE__ */ u3("div", { class: "ach-board card dash-span-full", children: [
    /* @__PURE__ */ u3("div", { class: "card-h", children: [
      /* @__PURE__ */ u3("h2", { children: "Achievements" }),
      /* @__PURE__ */ u3("span", { class: "badge badge-fire", children: [
        p3.earnedCount,
        "/",
        p3.totalCount,
        " unlocked"
      ] })
    ] }),
    /* @__PURE__ */ u3("div", { class: "ach-grid", children: p3.badges.map((b2, i4) => /* @__PURE__ */ u3("div", { class: "ach-item " + (b2.earned ? "ach-earned" : "ach-locked"), children: [
      /* @__PURE__ */ u3("div", { class: "ach-icon", "aria-hidden": "true", children: /* @__PURE__ */ u3("svg", { width: "24", height: "24", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round", children: [
        /* @__PURE__ */ u3("circle", { cx: "12", cy: "9", r: "6" }),
        /* @__PURE__ */ u3("path", { d: "M8.5 14 7 22l5-3 5 3-1.5-8" }),
        b2.earned ? /* @__PURE__ */ u3("path", { d: "m9.5 9 1.8 1.8L14.8 7.3" }) : null
      ] }) }),
      /* @__PURE__ */ u3("div", { class: "ach-title", children: b2.title }),
      /* @__PURE__ */ u3("div", { class: "ach-desc", children: b2.desc }),
      b2.earned ? /* @__PURE__ */ u3("div", { class: "ach-status", children: "\u2713 Unlocked" }) : /* @__PURE__ */ u3("div", { class: "ach-progress", children: [
        /* @__PURE__ */ u3("div", { class: "ach-bar", children: /* @__PURE__ */ u3("div", { class: "ach-bar-fill", style: `width:${b2.progressPct}%` }) }),
        /* @__PURE__ */ u3("div", { class: "ach-prog-lbl", children: b2.progressLabel })
      ] })
    ] }, i4)) })
  ] });
}
function mountAchievements(container, props) {
  R(/* @__PURE__ */ u3(AchievementsWall, { ...props }), container);
}

// src/ui/body-metrics.tsx
function Spark({ points }) {
  const W = 100, H2 = 34, P3 = 3;
  const min = Math.min(...points), max = Math.max(...points), range = max - min || 1;
  const X = (i4) => P3 + i4 / (points.length - 1) * (W - 2 * P3);
  const Y = (v3) => P3 + (1 - (v3 - min) / range) * (H2 - 2 * P3);
  const line = points.map((v3, i4) => `${X(i4).toFixed(1)},${Y(v3).toFixed(1)}`).join(" ");
  const area = `${X(0).toFixed(1)},${H2 - P3} ${line} ${X(points.length - 1).toFixed(1)},${H2 - P3}`;
  return /* @__PURE__ */ u3("svg", { class: "bm-spark", viewBox: `0 0 ${W} ${H2}`, preserveAspectRatio: "none", "aria-hidden": "true", children: [
    /* @__PURE__ */ u3("polygon", { class: "bm-spark-area", points: area }),
    /* @__PURE__ */ u3("polyline", { class: "bm-spark-line", points: line }),
    /* @__PURE__ */ u3("circle", { class: "bm-spark-dot", cx: X(points.length - 1), cy: Y(points[points.length - 1]), r: "2" })
  ] });
}
function BodyMetrics(p3) {
  const dir = p3.deltaDir > 0 ? "up" : p3.deltaDir < 0 ? "down" : "flat";
  return /* @__PURE__ */ u3("div", { class: "bm-board card dash-span-full", children: [
    /* @__PURE__ */ u3("div", { class: "card-h", children: /* @__PURE__ */ u3("h2", { children: "Body metrics" }) }),
    p3.hasWeight ? /* @__PURE__ */ u3("div", { class: "bm-weight", children: [
      /* @__PURE__ */ u3("div", { class: "bm-weight-num", children: [
        p3.currentWeight,
        /* @__PURE__ */ u3("span", { class: "bm-unit", children: [
          " ",
          p3.unit
        ] })
      ] }),
      p3.deltaLabel ? /* @__PURE__ */ u3("div", { class: "bm-delta " + dir, children: p3.deltaLabel }) : null,
      p3.weightPoints.length >= 2 ? /* @__PURE__ */ u3(Spark, { points: p3.weightPoints }) : null,
      p3.goalLabel ? /* @__PURE__ */ u3("div", { class: "bm-goal", children: [
        /* @__PURE__ */ u3("div", { class: "bm-goal-bar", children: /* @__PURE__ */ u3("div", { class: "bm-goal-fill", style: `width:${p3.goalPct}%` }) }),
        /* @__PURE__ */ u3("div", { class: "bm-goal-lbl", children: [
          p3.goalLabel,
          " \xB7 ",
          p3.goalPct,
          "%"
        ] })
      ] }) : null
    ] }) : /* @__PURE__ */ u3("p", { class: "k-sub", children: "Add your weight below to see it change over time." }),
    p3.comp.length ? /* @__PURE__ */ u3("div", { class: "bm-comp" + (p3.hasWeight ? "" : " bm-comp-top"), children: [
      /* @__PURE__ */ u3("div", { class: "bm-section-lbl", children: "Composition" }),
      /* @__PURE__ */ u3("div", { class: "bm-comp-grid", children: p3.comp.map((c3, i4) => /* @__PURE__ */ u3("div", { class: "bm-tile", children: [
        /* @__PURE__ */ u3("div", { class: "bm-tile-val", children: c3.value }),
        /* @__PURE__ */ u3("div", { class: "bm-tile-lbl", children: c3.label }),
        c3.sub ? /* @__PURE__ */ u3("div", { class: "bm-tile-sub", children: c3.sub }) : null
      ] }, i4)) })
    ] }) : null
  ] });
}
function mountBodyMetrics(container, props) {
  R(/* @__PURE__ */ u3(BodyMetrics, { ...props }), container);
}

// src/ui/partner-entry.tsx
function PartnerEntry(p3) {
  const a3 = p3.actions;
  return /* @__PURE__ */ u3("div", { class: "pn-entry card", children: [
    /* @__PURE__ */ u3("div", { class: "card-h", children: /* @__PURE__ */ u3("h2", { children: "Lift Together" }) }),
    p3.mode === "idle" ? /* @__PURE__ */ u3("div", { class: "pn-idle", children: [
      /* @__PURE__ */ u3("p", { class: "pn-sub", children: "Train with a friend in person \u2014 share a few big lifts at each of your own loads, then split to your own accessories." }),
      /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-cta btn-block pn-start", onClick: () => a3.startSession(), disabled: !!p3.busy, children: p3.busy ? "Starting\u2026" : "Start a session" }),
      /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-secondary-solid btn-block pn-open-join", onClick: () => a3.openJoin(), children: "Join with a code" }),
      p3.joinError ? /* @__PURE__ */ u3("div", { class: "pn-error", children: p3.joinError }) : null
    ] }) : null,
    p3.mode === "hosting" ? /* @__PURE__ */ u3("div", { class: "pn-hosting", children: [
      /* @__PURE__ */ u3("div", { class: "pn-code", "aria-label": `Join code ${p3.code || ""}`, children: [...p3.code || ""].map((c3, i4) => /* @__PURE__ */ u3("span", { class: "pn-code-char", children: c3 }, i4)) }),
      /* @__PURE__ */ u3("p", { class: "pn-sub", children: [
        "Have your partner tap ",
        /* @__PURE__ */ u3("b", { children: "Join with a code" }),
        " and enter this \u2014 or scan the QR."
      ] }),
      /* @__PURE__ */ u3("div", { class: "pn-qr", "data-code": p3.code }),
      /* @__PURE__ */ u3("p", { class: "pn-waiting", children: "Waiting for partners to join\u2026" }),
      /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-ghost btn-block pn-cancel", onClick: () => a3.cancel(), children: "Cancel" })
    ] }) : null,
    p3.mode === "joining" ? /* @__PURE__ */ u3(
      "form",
      {
        class: "pn-joining",
        onSubmit: (e3) => {
          e3.preventDefault();
          const inp = e3.currentTarget.querySelector(".pn-code-input");
          a3.submitJoin(inp ? inp.value : "");
        },
        children: [
          /* @__PURE__ */ u3("label", { children: "Session code" }),
          /* @__PURE__ */ u3("input", { class: "pn-code-input", type: "text", inputmode: "text", autocomplete: "off", spellcheck: false, placeholder: "ABC23X", maxlength: 8, "aria-label": "Session code" }),
          p3.joinError ? /* @__PURE__ */ u3("div", { class: "pn-error", children: p3.joinError }) : null,
          /* @__PURE__ */ u3("button", { type: "submit", class: "btn btn-cta btn-block pn-submit", disabled: !!p3.busy, children: "Join" }),
          /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-ghost btn-block pn-cancel", onClick: () => a3.cancel(), children: "Back" })
        ]
      }
    ) : null
  ] });
}
function mountPartnerEntry(container, props) {
  R(/* @__PURE__ */ u3(PartnerEntry, { ...props }), container);
}

// src/ui/partner-lobby.tsx
function PartnerLobby(p3) {
  const a3 = p3.actions;
  const me = p3.participants.find((x2) => x2.uid === p3.meUid);
  const everyoneReady = p3.participants.length > 0 && p3.participants.every((x2) => x2.ready);
  const canStart = p3.isHost && p3.participants.length >= 2 && everyoneReady;
  return /* @__PURE__ */ u3("div", { class: "pn-lobby card", children: [
    /* @__PURE__ */ u3("div", { class: "card-h", children: [
      /* @__PURE__ */ u3("h2", { children: "Lobby" }),
      /* @__PURE__ */ u3("span", { class: "badge badge-fire", children: [
        p3.participants.length,
        " in"
      ] })
    ] }),
    /* @__PURE__ */ u3("div", { class: "pn-roster", children: p3.participants.map((x2) => /* @__PURE__ */ u3("div", { class: "pn-member" + (x2.uid === p3.meUid ? " pn-me" : ""), children: [
      /* @__PURE__ */ u3("span", { class: "pn-dot " + (x2.online ? "pn-on" : "pn-off"), title: x2.online ? "Online" : "Offline" }),
      /* @__PURE__ */ u3("span", { class: "pn-name", children: x2.name }),
      x2.role === "host" ? /* @__PURE__ */ u3("span", { class: "badge badge-ice pn-role", children: "Host" }) : null,
      !x2.maxesShared ? /* @__PURE__ */ u3("span", { class: "pn-noshare", children: "Maxes private" }) : null,
      /* @__PURE__ */ u3("span", { class: "pn-ready " + (x2.ready ? "pn-is-ready" : "pn-not-ready"), children: x2.ready ? "\u2713 Ready" : "Not ready" })
    ] }, x2.uid)) }),
    /* @__PURE__ */ u3("div", { class: "pn-lobby-actions", children: [
      /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-block " + (me && me.ready ? "btn-secondary-solid" : "btn-cta") + " pn-toggle-ready", onClick: () => a3.toggleReady(!(me && me.ready)), children: me && me.ready ? "Not ready" : "I'm ready" }),
      /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-ghost btn-sm pn-invite", onClick: () => a3.invite(), children: "Invite a gym-buddy" }),
      p3.isHost ? /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-mint btn-block pn-start-session", disabled: !canStart, onClick: () => a3.start(), children: canStart ? "Continue \u2192 pick shared lifts" : p3.participants.length < 2 ? "Waiting for a partner\u2026" : "Waiting for everyone to ready up\u2026" }) : /* @__PURE__ */ u3("p", { class: "pn-hint", children: "Your host starts the session once everyone's ready." }),
      /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-ghost btn-sm pn-leave", onClick: () => a3.leave(), children: "Leave" })
    ] })
  ] });
}
function mountPartnerLobby(container, props) {
  R(/* @__PURE__ */ u3(PartnerLobby, { ...props }), container);
}

// src/ui/shared-block-proposal.tsx
var SRC_LABEL = {
  logged: "",
  estimated: "est.",
  calibrated: "set",
  none: ""
};
function SharedBlockProposal(p3) {
  const a3 = p3.actions;
  const myCalib = p3.lifts.some((l3) => l3.loads.some((x2) => x2.needsCalibration && x2.uid === p3.meUid));
  return /* @__PURE__ */ u3("div", { class: "sbp card", children: [
    /* @__PURE__ */ u3("div", { class: "card-h", children: [
      /* @__PURE__ */ u3("h2", { children: "Shared lifts" }),
      /* @__PURE__ */ u3("span", { class: "badge badge-fire", children: "Together" })
    ] }),
    /* @__PURE__ */ u3("p", { class: "sbp-sub", children: "Done together at each lifter's own load, then you split to your own accessories." }),
    /* @__PURE__ */ u3("div", { class: "sbp-vibes", role: "tablist", "aria-label": "Intensity", children: p3.vibes.map((v3) => /* @__PURE__ */ u3("button", { type: "button", class: "sbp-vibe" + (v3.id === p3.vibe ? " on" : ""), "aria-selected": v3.id === p3.vibe, onClick: () => a3.setVibe(v3.id), children: v3.label }, v3.id)) }),
    p3.lifts.length ? p3.lifts.map((l3) => /* @__PURE__ */ u3("div", { class: "sbp-lift", children: [
      /* @__PURE__ */ u3("div", { class: "sbp-lift-head", children: [
        /* @__PURE__ */ u3("span", { class: "sbp-lift-name", children: l3.name }),
        /* @__PURE__ */ u3("span", { class: "sbp-lift-scheme", children: [
          l3.scheme.sets,
          "\xD7",
          l3.scheme.reps,
          " \xB7 ",
          l3.scheme.intensityPct,
          "%"
        ] }),
        /* @__PURE__ */ u3("button", { type: "button", class: "sbp-remove", "aria-label": `Remove ${l3.name}`, onClick: () => a3.removeLift(l3.eid), children: "\xD7" })
      ] }),
      /* @__PURE__ */ u3("div", { class: "sbp-lift-reason", children: l3.reason }),
      /* @__PURE__ */ u3("div", { class: "sbp-loads", children: l3.loads.map((x2) => /* @__PURE__ */ u3("div", { class: "sbp-load" + (x2.needsCalibration ? " sbp-needs-cal" : ""), children: [
        /* @__PURE__ */ u3("span", { class: "sbp-load-name", children: x2.name }),
        x2.needsCalibration ? x2.uid === p3.meUid ? /* @__PURE__ */ u3("button", { type: "button", class: "sbp-cal-btn", onClick: () => a3.calibrate(l3.eid, x2.uid), children: "Set a max" }) : /* @__PURE__ */ u3("span", { class: "sbp-load-pending", children: "sets on their phone" }) : /* @__PURE__ */ u3("span", { class: "sbp-load-val", children: [
          x2.load,
          /* @__PURE__ */ u3("span", { class: "sbp-load-unit", children: [
            " ",
            x2.unit
          ] }),
          SRC_LABEL[x2.maxSource] ? /* @__PURE__ */ u3("span", { class: "sbp-load-src", children: [
            " ",
            SRC_LABEL[x2.maxSource]
          ] }) : null
        ] })
      ] }, x2.uid)) })
    ] }, l3.eid)) : /* @__PURE__ */ u3("p", { class: "sbp-empty", children: "No shared lift works for everyone's equipment/goals \u2014 add one manually." }),
    /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-ghost btn-sm btn-block sbp-add", onClick: () => a3.addLift(), children: "+ Add a lift" }),
    /* @__PURE__ */ u3("div", { class: "sbp-actions", children: [
      /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-secondary-solid sbp-back", onClick: () => a3.back(), children: "Back" }),
      /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-cta btn-block sbp-confirm", disabled: myCalib || !p3.lifts.length, onClick: () => a3.confirm(), children: myCalib ? "Set your max first" : "Start lifting \u2192" })
    ] })
  ] });
}
function mountSharedBlockProposal(container, props) {
  R(/* @__PURE__ */ u3(SharedBlockProposal, { ...props }), container);
}

// src/ui/match-board.tsx
var rxFor = (p3, eid) => p3.rx.find((r3) => r3.eid === eid);
function loadLabel(rx, unit) {
  if (!rx) return { text: "\u2026", cls: "mb-load-wait" };
  if (rx.source === "needs-calibration") return { text: "Set a max", cls: "mb-load-cal" };
  if (rx.load <= 0) return { text: `BW \xB7 ${rx.sets}\xD7${rx.reps}`, cls: "mb-load-bw" };
  return { text: `${rx.load} ${unit} \xB7 ${rx.sets}\xD7${rx.reps}${rx.source === "estimated" ? " est." : ""}`, cls: rx.source === "estimated" ? "mb-load-est" : "mb-load-prog" };
}
function Tile(p3) {
  const { item } = p3;
  const load = item.load > 0 ? `${item.load} ${p3.unit}` : "BW";
  return /* @__PURE__ */ u3("button", { type: "button", class: `mb-tile${p3.inJoint ? " in" : ""}`, onClick: p3.onTap, "aria-pressed": p3.inJoint, children: [
    /* @__PURE__ */ u3("span", { class: "mb-tile-name", children: item.name }),
    /* @__PURE__ */ u3("span", { class: "mb-tile-rx", children: [
      item.sets,
      "\xD7",
      item.reps,
      " \xB7 ",
      load
    ] }),
    /* @__PURE__ */ u3("span", { class: "mb-tile-mark", children: p3.inJoint ? "\u2713 shared" : "+ share" })
  ] });
}
function MatchBoard(p3) {
  const a3 = p3.actions;
  const me = p3.participants.find((x2) => x2.uid === p3.meUid);
  const others = p3.participants.filter((x2) => x2.uid !== p3.meUid);
  const jointEids = new Set(p3.joints.map((j3) => j3.eid));
  const myNeedsCal = (me?.rx || []).filter((r3) => jointEids.has(r3.eid) && r3.source === "needs-calibration");
  const canStart = p3.joints.length > 0 && myNeedsCal.length === 0;
  return /* @__PURE__ */ u3("div", { class: "mb-flow", children: [
    /* @__PURE__ */ u3("div", { class: "mb-head", children: [
      /* @__PURE__ */ u3("h2", { children: "Build today together" }),
      /* @__PURE__ */ u3("span", { class: "mb-sub", children: "Tap your lifts into the middle to do them together \u2014 each at your own load. The rest you'll do solo." })
    ] }),
    /* @__PURE__ */ u3("div", { class: "mb-board", children: [
      /* @__PURE__ */ u3("div", { class: "mb-col mb-col-me", children: [
        /* @__PURE__ */ u3("div", { class: "mb-col-h", children: "Your plan" }),
        me && me.dayPlan.length ? me.dayPlan.map((it) => /* @__PURE__ */ u3(Tile, { item: it, unit: p3.unit, inJoint: jointEids.has(it.eid), onTap: () => a3.toggle(it) }, it.eid)) : /* @__PURE__ */ u3("div", { class: "mb-empty", children: "No lifts programmed today \u2014 your partner can still pull you into theirs." })
      ] }),
      /* @__PURE__ */ u3("div", { class: "mb-col mb-col-joint", children: [
        /* @__PURE__ */ u3("div", { class: "mb-col-h", children: [
          "Together ",
          /* @__PURE__ */ u3("span", { class: "mb-count", children: p3.joints.length })
        ] }),
        p3.joints.length === 0 ? /* @__PURE__ */ u3("div", { class: "mb-empty", children: "Nothing shared yet. Tap a lift from either side." }) : null,
        p3.joints.map((j3) => /* @__PURE__ */ u3("div", { class: "mb-joint-lift", children: [
          /* @__PURE__ */ u3("div", { class: "mb-joint-top", children: [
            /* @__PURE__ */ u3("span", { class: "mb-joint-name", children: j3.name }),
            /* @__PURE__ */ u3("button", { type: "button", class: "mb-remove", "aria-label": `Remove ${j3.name}`, onClick: () => a3.remove(j3.eid), children: "\xD7" })
          ] }),
          p3.participants.map((pt) => {
            const rx = rxFor(pt, j3.eid);
            const lbl = loadLabel(rx, p3.unit);
            const mine = pt.uid === p3.meUid;
            return /* @__PURE__ */ u3("div", { class: "mb-load-row", children: [
              /* @__PURE__ */ u3("span", { class: "mb-load-who", children: pt.name }),
              lbl.cls === "mb-load-cal" ? mine ? /* @__PURE__ */ u3("button", { type: "button", class: "mb-load-cal", onClick: () => rx && a3.calibrate(rx), children: "Set a max" }) : /* @__PURE__ */ u3("span", { class: "mb-load-wait", children: "sets on their phone" }) : /* @__PURE__ */ u3("span", { class: `mb-load ${lbl.cls}`, children: lbl.text })
            ] }, pt.uid);
          })
        ] }, j3.eid))
      ] }),
      /* @__PURE__ */ u3("div", { class: "mb-col mb-col-partner", children: others.map((o3) => /* @__PURE__ */ u3("div", { class: "mb-partner", children: [
        /* @__PURE__ */ u3("div", { class: "mb-col-h", children: [
          o3.name,
          "'s plan"
        ] }),
        o3.dayPlan.length ? o3.dayPlan.map((it) => /* @__PURE__ */ u3("div", { class: `mb-ptile${jointEids.has(it.eid) ? " in" : ""}`, children: [
          /* @__PURE__ */ u3("span", { class: "mb-tile-name", children: it.name }),
          /* @__PURE__ */ u3("span", { class: "mb-tile-rx", children: [
            it.sets,
            "\xD7",
            it.reps,
            it.load > 0 ? ` \xB7 ${it.load} ${p3.unit}` : ""
          ] }),
          jointEids.has(it.eid) ? /* @__PURE__ */ u3("span", { class: "mb-tile-mark", children: "\u2713" }) : null
        ] }, it.eid)) : /* @__PURE__ */ u3("div", { class: "mb-empty", children: "No lifts today." })
      ] }, o3.uid)) })
    ] }),
    /* @__PURE__ */ u3("div", { class: "mb-actions", children: [
      /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-ghost mb-back", onClick: () => a3.back(), children: "Back" }),
      /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-cta mb-start", disabled: !canStart || !!p3.busy, onClick: () => a3.start(), children: p3.joints.length === 0 ? "Pick a shared lift" : myNeedsCal.length ? "Set your max first" : "Start lifting \u2192" })
    ] })
  ] });
}
function mountMatchBoard(container, props) {
  R(/* @__PURE__ */ u3(MatchBoard, { ...props }), container);
}

// src/ui/schedule-planner.tsx
function SchedulePlanner(p3) {
  const [board, setBoard] = d2(p3.days);
  const set = (i4, patch) => setBoard((b2) => b2.map((d3, j3) => j3 === i4 ? { ...d3, ...patch } : d3));
  const trainingDays = board.filter((d3) => d3.slot).length;
  const a3 = p3.actions;
  return /* @__PURE__ */ u3("div", { class: "wk-overlay", role: "dialog", "aria-modal": "true", "aria-label": "Weekly schedule planner", onClick: (e3) => {
    if (e3.target === e3.currentTarget) a3.cancel();
  }, children: /* @__PURE__ */ u3("div", { class: "wk-sheet", children: [
    /* @__PURE__ */ u3("div", { class: "wk-head", children: [
      /* @__PURE__ */ u3("div", { children: [
        /* @__PURE__ */ u3("h2", { children: "Plan your week" }),
        /* @__PURE__ */ u3("span", { class: "wk-week", children: p3.weekLabel })
      ] }),
      /* @__PURE__ */ u3("span", { class: "wk-count", children: [
        trainingDays,
        " training day",
        trainingDays === 1 ? "" : "s"
      ] })
    ] }),
    /* @__PURE__ */ u3("p", { class: "wk-sub", children: "Put each session on the day that fits \u2014 or set a day to Rest. Switch a day to Home if you won't have your full gym; the workout adapts." }),
    /* @__PURE__ */ u3("div", { class: "wk-rows", children: board.map((d3, i4) => /* @__PURE__ */ u3("div", { class: `wk-row${d3.slot ? " on" : ""}${d3.isToday ? " today" : ""}`, children: [
      /* @__PURE__ */ u3("div", { class: "wk-day", children: [
        d3.label,
        d3.isToday ? /* @__PURE__ */ u3("span", { class: "wk-today", children: "today" }) : null
      ] }),
      /* @__PURE__ */ u3("select", { class: "wk-slot input-sm", value: d3.slot ?? "rest", onChange: (e3) => set(i4, { slot: e3.target.value === "rest" ? null : e3.target.value }), children: [
        /* @__PURE__ */ u3("option", { value: "rest", children: "Rest / off" }),
        p3.sessionOptions.map((o3) => /* @__PURE__ */ u3("option", { value: o3.slot, children: o3.label }, o3.slot))
      ] }),
      d3.slot ? /* @__PURE__ */ u3("select", { class: "wk-equip input-sm", value: d3.equip || p3.equipOptions[0]?.value, onChange: (e3) => set(i4, { equip: e3.target.value }), children: p3.equipOptions.map((o3) => /* @__PURE__ */ u3("option", { value: o3.value, children: o3.label }, o3.value)) }) : /* @__PURE__ */ u3("span", { class: "wk-rest-lbl", children: "\u2014" })
    ] }, d3.date)) }),
    /* @__PURE__ */ u3("div", { class: "wk-actions", children: [
      /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-ghost wk-cancel", onClick: () => a3.cancel(), children: "Cancel" }),
      /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-secondary-solid wk-save-default", disabled: !!p3.busy, onClick: () => a3.saveDefault(board), children: "Save as my default" }),
      /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-cta wk-apply", disabled: !!p3.busy, onClick: () => a3.apply(board), children: "Apply to this week" })
    ] }),
    /* @__PURE__ */ u3("p", { class: "wk-foot", children: [
      "\u201CApply to this week\u201D changes just this week. \u201CSave as my default\u201D makes this your standing weekly pattern going forward.",
      p3.canReset && p3.actions.reset ? /* @__PURE__ */ u3(S, { children: [
        " \xB7 ",
        /* @__PURE__ */ u3("button", { type: "button", class: "wk-reset", onClick: () => p3.actions.reset(), children: "Back to my program\u2019s automatic schedule" })
      ] }) : null
    ] })
  ] }) });
}
function mountSchedulePlanner(container, props) {
  R(/* @__PURE__ */ u3(SchedulePlanner, { ...props }), container);
}

// src/ui/calibration-sheet.tsx
function CalibrationSheet(p3) {
  const [w3, setW] = d2("");
  const [r3, setR] = d2("5");
  const max = calibrationToMax(Number(w3) || 0, Number(r3) || 0);
  return /* @__PURE__ */ u3("div", { class: "cal-overlay", role: "dialog", "aria-modal": "true", "aria-labelledby": "cal-title", onClick: (e3) => {
    if (e3.target === e3.currentTarget) p3.onCancel();
  }, children: /* @__PURE__ */ u3("div", { class: "cal-sheet", children: [
    /* @__PURE__ */ u3("div", { class: "cal-title", id: "cal-title", children: [
      "Set your ",
      p3.liftName,
      " max"
    ] }),
    /* @__PURE__ */ u3("p", { class: "cal-sub", children: "No logged max yet \u2014 do one solid set and enter it. We'll estimate your working load and refine it as you train." }),
    /* @__PURE__ */ u3("div", { class: "cal-row", children: [
      /* @__PURE__ */ u3("div", { children: [
        /* @__PURE__ */ u3("label", { children: [
          "Weight (",
          p3.unit,
          ")"
        ] }),
        /* @__PURE__ */ u3("input", { type: "number", class: "cal-w input-sm", value: w3, min: "0", step: "any", inputmode: "decimal", onInput: (e3) => setW(e3.target.value) })
      ] }),
      /* @__PURE__ */ u3("div", { children: [
        /* @__PURE__ */ u3("label", { children: "Reps" }),
        /* @__PURE__ */ u3("input", { type: "number", class: "cal-r input-sm", value: r3, min: "1", inputmode: "numeric", onInput: (e3) => setR(e3.target.value) })
      ] })
    ] }),
    /* @__PURE__ */ u3("div", { class: "cal-est", children: max > 0 ? /* @__PURE__ */ u3(S, { children: [
      "\u2248 ",
      /* @__PURE__ */ u3("b", { children: [
        max,
        " ",
        p3.unit
      ] }),
      " estimated 1RM"
    ] }) : "Enter a set above" }),
    /* @__PURE__ */ u3("div", { class: "cal-actions", children: [
      /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-ghost cal-cancel", onClick: () => p3.onCancel(), children: "Cancel" }),
      /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-cta btn-block cal-submit", disabled: !(max > 0), onClick: () => p3.onSubmit(max), children: "Set max" })
    ] })
  ] }) });
}
function mountCalibrationSheet(container, props) {
  R(/* @__PURE__ */ u3(CalibrationSheet, { ...props }), container);
}

// src/ui/partner-app.tsx
var ERR = { "not-found": "No session with that code.", expired: "That code has expired.", gone: "That session is no longer available.", closed: "That session has already ended." };
function toUsers(session, ctx) {
  return Object.values(session.participants).map((p3) => ({
    uid: p3.uid,
    name: p3.name,
    maxes: p3.maxes,
    focus: p3.focus || [],
    equipment: p3.equipment || [],
    bodyweightLb: p3.uid === ctx.uid ? ctx.bodyweightLb : void 0,
    experience: p3.uid === ctx.uid ? ctx.experience : void 0
  }));
}
function incrFor(eid, catalog = PARTNER_COMPOUNDS) {
  return catalog.find((c3) => c3.eid === eid)?.increment ?? 5;
}
function PartnerApp(p3) {
  const { backend, ctx } = p3;
  const me = { uid: ctx.uid, handle: ctx.handle, name: ctx.name, maxes: ctx.maxes, focus: ctx.focus, equipment: ctx.equipment, dayPlan: ctx.dayPlan || [] };
  const [view, setView] = d2("entry");
  const [sessionId, setSessionId] = d2(null);
  const [session, setSession] = d2(null);
  const [feed, setFeed] = d2([]);
  const [code, setCode] = d2("");
  const [joinError, setJoinError] = d2("");
  const [busy, setBusy] = d2(false);
  const [vibe, setVibe] = d2("hypertrophy");
  const [removed, setRemoved] = d2(/* @__PURE__ */ new Set());
  const [calib, setCalib] = d2(null);
  const [calibratedMaxes, setCalibratedMaxes] = d2({});
  const [setupNeeded, setSetupNeeded] = d2(false);
  const triedInitial = A2(false);
  const onCalibSubmit = (max) => {
    if (calib) setCalibratedMaxes((m3) => ({ ...m3, [calib.key]: max }));
    setCalib(null);
  };
  const withCalib = (content) => /* @__PURE__ */ u3(S, { children: [
    content,
    calib ? /* @__PURE__ */ u3(CalibrationSheet, { liftName: calib.liftName, unit: ctx.unit, onSubmit: onCalibSubmit, onCancel: () => setCalib(null) }) : null
  ] });
  y2(() => {
    if (!sessionId) return;
    const u1 = backend.watchSession(sessionId, (s3) => setSession(s3));
    const u22 = backend.watchFeed(sessionId, (f4) => setFeed(f4));
    const ms = p3.heartbeatMs ?? 1e4;
    const hb = ms > 0 ? setInterval(() => {
      heartbeat(backend, sessionId, ctx.uid).catch(() => {
      });
    }, ms) : null;
    return () => {
      u1();
      u22();
      if (hb) clearInterval(hb);
    };
  }, [sessionId]);
  y2(() => {
    if (p3.initialJoinCode && !triedInitial.current) {
      triedInitial.current = true;
      doJoin(p3.initialJoinCode);
    }
  }, []);
  function describeErr(e3) {
    if (e3?.code === "permission-denied" || /insufficient permissions|PERMISSION_DENIED/i.test(e3?.message || "")) {
      setSetupNeeded(true);
      return "Partner Sessions need a one-time server setup.";
    }
    return "Couldn't start: " + (e3?.message || "network error \u2014 check your connection.");
  }
  async function startSession() {
    setBusy(true);
    setJoinError("");
    try {
      const r3 = await hostCreateSession(backend, me, { vibe, shareMaxes: ctx.shareMaxes });
      setCode(r3.code);
      setSessionId(r3.session.id);
    } catch (e3) {
      if (typeof console !== "undefined") console.error("[partner] hostCreateSession failed", e3);
      const msg = describeErr(e3);
      setJoinError(msg);
      p3.onToast?.(msg);
    } finally {
      setBusy(false);
    }
  }
  async function doJoin(raw) {
    setBusy(true);
    setJoinError("");
    try {
      const r3 = await joinByCode(backend, me, raw, { shareMaxes: ctx.shareMaxes });
      if (r3.ok) {
        setSessionId(r3.session.id);
        setCode(r3.session.joinCode || "");
      } else setJoinError(ERR[r3.error] || "Could not join.");
    } catch (e3) {
      if (typeof console !== "undefined") console.error("[partner] joinByCode failed", e3);
      const msg = describeErr(e3);
      setJoinError(msg);
      p3.onToast?.(msg);
    } finally {
      setBusy(false);
    }
  }
  const meReady = !!(session && session.participants[ctx.uid]?.ready);
  const isHost = !!(session && session.hostUid === ctx.uid);
  const now = backend.now();
  const suggestions = T2(() => {
    if (!session) return [];
    return suggestSharedLifts(toUsers(session, ctx), ctx.catalog ?? PARTNER_COMPOUNDS).filter((s3) => !removed.has(s3.eid));
  }, [session && JSON.stringify(session.participants), vibe, removed]);
  const proposalLifts = T2(() => {
    if (!session) return [];
    const users = toUsers(session, ctx);
    const scheme = VIBE_SCHEMES[vibe];
    return suggestions.map((s3) => {
      const plan = buildSharedLiftPlan(s3, users, scheme, incrFor(s3.eid, ctx.catalog ?? PARTNER_COMPOUNDS));
      return {
        eid: s3.eid,
        name: s3.name,
        reason: s3.reason,
        scheme,
        loads: plan.loads.map((l3) => ({ uid: l3.uid, name: l3.name, load: l3.load, unit: ctx.unit, maxSource: l3.maxSource, needsCalibration: l3.needsCalibration }))
      };
    });
  }, [suggestions, vibe, session && JSON.stringify(session.participants)]);
  const qrHtml = T2(() => {
    if (!code) return null;
    const base = typeof location !== "undefined" ? location.origin + location.pathname : "";
    return qrSvg(base + "#join=" + code);
  }, [code]);
  const myLifter = T2(() => ({
    dayPlan: ctx.dayPlan || [],
    scheme: ctx.scheme || VIBE_SCHEMES.hypertrophy,
    strengthByKey: { ...ctx.strengthByKey || {}, ...calibratedMaxes },
    bodyweightKeys: ctx.bodyweightKeys || [],
    unit: ctx.unit
  }), [ctx, calibratedMaxes]);
  const joints = T2(() => jointLiftsFromMap(session?.jointLifts), [session && JSON.stringify(session.jointLifts)]);
  const myRx = T2(() => buildJointPlan(myLifter, joints), [myLifter, joints]);
  y2(() => {
    if (!sessionId || !session || session.status !== "proposing") return;
    const mine = session.participants[ctx.uid]?.jointRx || [];
    if (JSON.stringify(mine) !== JSON.stringify(myRx)) publishJointRx(backend, sessionId, ctx.uid, myRx).catch(() => {
    });
  }, [sessionId, session?.status, JSON.stringify(myRx)]);
  if (!session) {
    if (setupNeeded) {
      return /* @__PURE__ */ u3("div", { class: "pn-entry card pn-setup", children: [
        /* @__PURE__ */ u3("div", { class: "card-h", children: /* @__PURE__ */ u3("h2", { children: "Almost there" }) }),
        /* @__PURE__ */ u3("p", { class: "pn-sub", children: "Lift Together needs a quick one-time server permission update before the first session can be created. This is an owner-level setup step \u2014 once it's done, partner sessions work for everyone." }),
        /* @__PURE__ */ u3("ol", { class: "pn-setup-steps", children: [
          /* @__PURE__ */ u3("li", { children: [
            "Open the ",
            /* @__PURE__ */ u3("b", { children: "Firebase console" }),
            " \u2192 Firestore Database \u2192 ",
            /* @__PURE__ */ u3("b", { children: "Rules" }),
            "."
          ] }),
          /* @__PURE__ */ u3("li", { children: [
            "Add the ",
            /* @__PURE__ */ u3("code", { children: "partner_sessions" }),
            ", ",
            /* @__PURE__ */ u3("code", { children: "session_codes" }),
            " & ",
            /* @__PURE__ */ u3("code", { children: "partner_invites" }),
            " rules, then ",
            /* @__PURE__ */ u3("b", { children: "Publish" }),
            "."
          ] }),
          /* @__PURE__ */ u3("li", { children: [
            "Come back and tap ",
            /* @__PURE__ */ u3("b", { children: "Try again" }),
            "."
          ] })
        ] }),
        /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-cta btn-block pn-setup-retry", onClick: () => {
          setSetupNeeded(false);
          setJoinError("");
        }, children: "Try again" }),
        /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-ghost btn-block", onClick: () => p3.onExit(), children: "Close" })
      ] });
    }
    return /* @__PURE__ */ u3(
      PartnerEntry,
      {
        mode: view === "joining" ? "joining" : "idle",
        code,
        joinError,
        busy,
        actions: { startSession, openJoin: () => setView("joining"), submitJoin: (c3) => doJoin(c3), cancel: () => {
          setView("entry");
          setJoinError("");
        } }
      }
    );
  }
  if (session.status === "lobby") {
    const roster = Object.values(session.participants).map((x2) => ({
      uid: x2.uid,
      name: x2.name,
      handle: x2.handle,
      role: x2.role,
      ready: x2.ready,
      online: isOnline(x2, now),
      maxesShared: x2.maxesShared
    }));
    return /* @__PURE__ */ u3("div", { class: "pn-flow", children: [
      isHost && code ? /* @__PURE__ */ u3("div", { class: "pn-lobby-code", children: [
        "Join code: ",
        /* @__PURE__ */ u3("b", { children: code })
      ] }) : null,
      isHost && qrHtml ? /* @__PURE__ */ u3("div", { class: "pn-qr", "aria-label": "Scan to join", dangerouslySetInnerHTML: { __html: qrHtml } }) : null,
      /* @__PURE__ */ u3(
        PartnerLobby,
        {
          participants: roster,
          meUid: ctx.uid,
          isHost,
          actions: {
            toggleReady: (r3) => setReadyRemote(backend, session.id, ctx.uid, r3),
            start: () => transition(backend, session.id, "proposing"),
            invite: () => {
              try {
                const url = location.origin + location.pathname + "#join=" + code;
                const done = () => p3.onToast?.("Invite link copied \u2014 text it to your partner.");
                if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).then(done, done);
                else done();
              } catch {
              }
            },
            leave: () => p3.onExit()
          }
        }
      )
    ] });
  }
  if (session.status === "proposing") {
    const participants = Object.values(session.participants).map((x2) => ({
      uid: x2.uid,
      name: x2.name,
      dayPlan: x2.dayPlan || [],
      rx: x2.uid === ctx.uid ? myRx : x2.jointRx || []
    }));
    return withCalib(
      /* @__PURE__ */ u3(
        MatchBoard,
        {
          meUid: ctx.uid,
          participants,
          joints,
          unit: ctx.unit,
          busy,
          actions: {
            toggle: (item) => {
              const isIn = joints.some((j3) => j3.eid === item.eid);
              const jl = isIn ? null : { eid: item.eid, key: liftKeyForName(item.name), name: item.name, addedBy: ctx.uid, addedAt: backend.now() };
              toggleJointLift(backend, session.id, jl, item.eid).catch(() => {
              });
            },
            remove: (eid) => {
              toggleJointLift(backend, session.id, null, eid).catch(() => {
              });
            },
            calibrate: (rx) => setCalib({ eid: rx.eid, key: rx.key, liftName: rx.name }),
            start: async () => {
              await publishJointRx(backend, session.id, ctx.uid, myRx).catch(() => {
              });
              p3.onStartJoint?.(myRx);
            },
            back: () => transition(backend, session.id, "lobby")
          }
        }
      )
    );
  }
  if (session.status === "active" || session.status === "split") {
    return /* @__PURE__ */ u3("div", { class: "pn-split card", children: [
      /* @__PURE__ */ u3("div", { class: "card-h", children: /* @__PURE__ */ u3("h2", { children: "Training together" }) }),
      /* @__PURE__ */ u3("p", { class: "pn-sub", children: "Your shared lifts are loaded on your Train tab \u2014 do them together at each of your own loads, then finish your own accessories. Your partner does theirs." }),
      /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-cta btn-block", onClick: () => p3.onGoToSplit?.(), children: "Go to my workout" }),
      /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-ghost btn-block", onClick: () => p3.onExit(), children: "Leave session" })
    ] });
  }
  return /* @__PURE__ */ u3("div", { class: "pn-done card", children: [
    /* @__PURE__ */ u3("div", { class: "card-h", children: /* @__PURE__ */ u3("h2", { children: session.status === "abandoned" ? "Session ended" : "Nice work together" }) }),
    /* @__PURE__ */ u3("button", { type: "button", class: "btn btn-cta btn-block", onClick: () => p3.onExit(), children: "Done" })
  ] });
}
function mountPartnerApp(container, props) {
  R(/* @__PURE__ */ u3(PartnerApp, { ...props }), container);
}

// src/ui/program-picker.tsx
var DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
var WEEK = [1, 2, 3, 4, 5, 6, 0];
var EQUIP2 = [["barbell", "Barbell"], ["rack", "Rack"], ["bench", "Bench"], ["dumbbell", "Dumbbells"], ["kettlebell", "Kettlebell"], ["machine", "Machines"], ["bands", "Bands"], ["pullup_bar", "Pull-up bar"]];
var GYM = EQUIP2.map((e3) => e3[0]);
var PLACES = [["gym", "Full gym", GYM], ["home", "Dumbbells at home", ["dumbbell", "bands"]], ["none", "No equipment", ["bodyweight"]]];
var RUNS = [[0, "I don't run yet"], [1, "1 mile"], [2, "2 miles"], [3, "3 miles"], [5, "5 miles"], [8, "8 miles"], [10, "10+ miles"]];
var HEALTH = [
  ["heart", "A heart condition"],
  ["metabolic", "Diabetes or kidney disease"],
  ["symptoms", "Chest pain, fainting or unusual breathlessness"],
  ["injury", "An injury or ongoing pain"]
];
var needsClearance = (h3) => h3.some((x2) => x2 === "heart" || x2 === "metabolic" || x2 === "symptoms");
var isGentle = (a3) => needsClearance(a3.health) && a3.cleared !== "yes";
function configFromAnswers(id, a3, today) {
  const { weeks } = planWeeks(id, { longestRun: a3.longestRun, eventDate: a3.eventDate, startDate: today });
  return normalizeConfig({
    id,
    days: a3.days.length,
    minutes: a3.minutes,
    weeks,
    focus: a3.focus,
    longestRun: a3.longestRun,
    cardio: a3.cardio,
    test: a3.test,
    eventDate: a3.eventDate,
    gentle: isGentle(a3)
  });
}
function questionsFor(id, a3) {
  return (profileById(id)?.asks || []).filter((q2) => {
    if (q2 === "longest_run") return !(id === "lift_run" && a3.cardio === "low") && !(id === "fitness_test" && a3.test === "fire");
    return true;
  });
}
function Choice(p3) {
  return /* @__PURE__ */ u3("button", { type: "button", role: "radio", "aria-checked": p3.on, class: `pk-choice ${p3.on ? "on" : ""}`, onClick: p3.onClick, children: [
    /* @__PURE__ */ u3("span", { class: "pk-choice-title", children: p3.title }),
    p3.sub ? /* @__PURE__ */ u3("span", { class: "pk-choice-sub", children: p3.sub }) : null,
    p3.extra ? /* @__PURE__ */ u3("span", { class: "pk-choice-extra", children: p3.extra }) : null
  ] });
}
function Chip(p3) {
  return /* @__PURE__ */ u3("button", { type: "button", role: p3.role || "radio", "aria-checked": p3.on, class: `pk-chip ${p3.on ? "on" : ""}`, onClick: p3.onClick, children: p3.label });
}
function WeekList({ days, open }) {
  return /* @__PURE__ */ u3("div", { class: "pk-week", children: days.map((d3, i4) => /* @__PURE__ */ u3("details", { class: "pk-day", open: open && i4 === 0, children: [
    /* @__PURE__ */ u3("summary", { children: [
      /* @__PURE__ */ u3("span", { class: "pk-dow", children: DOW[d3.dow] }),
      /* @__PURE__ */ u3("span", { class: "pk-day-name", children: d3.focus }),
      /* @__PURE__ */ u3("span", { class: "pk-day-min", children: [
        d3.minutes,
        " min"
      ] })
    ] }),
    /* @__PURE__ */ u3("ul", { children: d3.exercises.map((x2) => /* @__PURE__ */ u3("li", { children: x2 }, x2)) })
  ] }, `${d3.dow}-${i4}`)) });
}
function ProgramPicker(p3) {
  const [a3, setA] = d2(() => ({
    want: null,
    pick: null,
    experience: "never",
    days: [1, 3, 5],
    minutes: 45,
    equip: GYM,
    longestRun: 0,
    eventDate: "",
    test: "military",
    focus: "none",
    cardio: "run",
    life: "general",
    health: [],
    cleared: "",
    weight: 0,
    name: "",
    ...p3.initial,
    ...p3.startAt ? { want: WANTS.find((w3) => w3.profiles.includes(p3.startAt))?.id || "start", pick: p3.startAt } : {}
  }));
  const [step, setStep] = d2(p3.startAt ? "fit" : "want");
  const [chosen, setChosen] = d2(null);
  const [showAlts, setShowAlts] = d2(false);
  const [busy, setBusy] = d2(false);
  const top = A2(null);
  const set = (x2) => setA((v3) => ({ ...v3, ...x2 }));
  const cards = a3.want ? WANTS.find((w3) => w3.id === a3.want)?.profiles || [] : [];
  const steps = cards.length === 1 ? ["want", "fit", "safety", "plan"] : ["want", "pick", "fit", "safety", "plan"];
  const at = Math.max(0, steps.indexOf(step));
  const go = (s3) => {
    setStep(s3);
    setShowAlts(false);
  };
  y2(() => {
    try {
      top.current?.scrollIntoView({ block: "start" });
      top.current?.focus({ preventScroll: true });
    } catch {
    }
  }, [step]);
  const match = a3.want ? matchProfile({ want: a3.want, pick: a3.pick, experience: a3.experience, days: a3.days.length, minutes: a3.minutes, longestRun: a3.longestRun }) : null;
  const id = chosen || match?.id || "first_steps";
  const asks = [.../* @__PURE__ */ new Set([...a3.pick ? questionsFor(a3.pick, a3) : [], ...questionsFor(id, a3)])];
  const back = () => {
    if (at > 0) go(steps[at - 1]);
    else p3.onCancel?.();
  };
  const next = () => {
    setChosen(null);
    go(steps[Math.min(at + 1, steps.length - 1)]);
  };
  const fitOk = a3.days.length >= 3 && a3.equip.length > 0;
  const safeOk = !needsClearance(a3.health) || a3.cleared !== "";
  const head = (title, sub) => /* @__PURE__ */ u3("div", { ref: top, tabIndex: -1, class: "pk-head", children: [
    /* @__PURE__ */ u3("h1", { class: "pk-title", children: title }),
    /* @__PURE__ */ u3("p", { class: "pk-sub", children: sub })
  ] });
  const toggle = (list, v3) => list.includes(v3) ? list.filter((x2) => x2 !== v3) : [...list, v3];
  const planStep = () => {
    const prof = profileById(id);
    const cfg = configFromAnswers(id, a3, p3.today);
    const wk = planWeeks(id, { longestRun: a3.longestRun, eventDate: a3.eventDate, startDate: p3.today });
    const days = p3.preview(cfg, a3);
    const easy = deloadWeeks(cfg.id, cfg.weeks);
    const mine = !!match && id === match.id;
    const alts = (match ? [match.id, ...match.alternatives] : prof.next).filter((x2, i4, arr) => x2 !== id && arr.indexOf(x2) === i4).slice(0, 2);
    const minutes = days.length ? Math.round(days.reduce((t3, d3) => t3 + d3.minutes, 0) / days.length) : cfg.minutes;
    return /* @__PURE__ */ u3(S, { children: [
      head(prof.name, mine ? match.why : prof.about),
      mine ? /* @__PURE__ */ u3("p", { class: "pk-about", children: prof.about }) : null,
      /* @__PURE__ */ u3("div", { class: "pk-facts", children: [
        /* @__PURE__ */ u3("div", { children: [
          /* @__PURE__ */ u3("b", { children: days.length }),
          /* @__PURE__ */ u3("span", { children: "days a week" })
        ] }),
        /* @__PURE__ */ u3("div", { children: [
          /* @__PURE__ */ u3("b", { children: minutes }),
          /* @__PURE__ */ u3("span", { children: "min each" })
        ] }),
        /* @__PURE__ */ u3("div", { children: [
          /* @__PURE__ */ u3("b", { children: cfg.weeks }),
          /* @__PURE__ */ u3("span", { children: "weeks" })
        ] })
      ] }),
      (mine ? match.notes : []).concat(wk.note ? [wk.note] : [], cfg.gentle ? ["No hard efforts or tests until a doctor clears you."] : []).map((n2) => /* @__PURE__ */ u3("p", { class: "pk-note", children: n2 }, n2)),
      p3.before ? /* @__PURE__ */ u3(S, { children: [
        /* @__PURE__ */ u3("h2", { class: "pk-label", children: [
          "Your week now: ",
          p3.before.name
        ] }),
        /* @__PURE__ */ u3(WeekList, { days: p3.before.days })
      ] }) : null,
      /* @__PURE__ */ u3("h2", { class: "pk-label", children: p3.before ? "Your new first week" : "Your first week" }),
      /* @__PURE__ */ u3(WeekList, { days, open: !p3.before }),
      /* @__PURE__ */ u3("p", { class: "pk-small", children: [
        easy.length ? `Lighter ${easy.length > 1 ? "weeks" : "week"}: ${easy.join(" and ")}. ` : "",
        "Weights and distances adjust to what you log."
      ] }),
      p3.mode === "signup" ? /* @__PURE__ */ u3("label", { class: "pk-field", children: [
        "What should we call you? (optional)",
        /* @__PURE__ */ u3("input", { type: "text", class: "pk-name", autocomplete: "given-name", value: a3.name, onInput: (e3) => set({ name: e3.target.value }) })
      ] }) : null,
      /* @__PURE__ */ u3("button", { type: "button", class: "pk-primary", disabled: busy, onClick: async () => {
        setBusy(true);
        try {
          await p3.onFinish({ config: cfg, answers: a3, gentle: cfg.gentle });
        } finally {
          setBusy(false);
        }
      }, children: busy ? "Saving\u2026" : p3.mode === "signup" ? "Start this plan" : "Switch now" }),
      p3.onLater ? /* @__PURE__ */ u3("button", { type: "button", class: "pk-secondary", onClick: p3.onLater, children: p3.laterLabel || "Not now" }) : null,
      alts.length ? /* @__PURE__ */ u3("button", { type: "button", class: "pk-link", "aria-expanded": showAlts, onClick: () => setShowAlts(!showAlts), children: "Not quite me" }) : null,
      showAlts ? /* @__PURE__ */ u3("div", { class: "pk-list", children: [
        alts.map((x2) => {
          const q2 = profileById(x2);
          return /* @__PURE__ */ u3(Choice, { on: false, title: q2.name, sub: q2.me, onClick: () => {
            setChosen(x2);
            go("plan");
          } }, x2);
        }),
        /* @__PURE__ */ u3("button", { type: "button", class: "pk-secondary", onClick: () => {
          setChosen(null);
          set({ pick: null });
          go("want");
        }, children: "Start again from the first question" })
      ] }) : null
    ] });
  };
  return /* @__PURE__ */ u3("div", { class: "pk", role: "form", "aria-label": "Choose your plan", children: [
    /* @__PURE__ */ u3("div", { class: "pk-bar", children: [
      at > 0 || p3.onCancel ? /* @__PURE__ */ u3("button", { type: "button", class: "pk-back", onClick: back, children: at > 0 ? "Back" : "Cancel" }) : /* @__PURE__ */ u3("span", {}),
      /* @__PURE__ */ u3("div", { class: "pk-progress", role: "progressbar", "aria-valuemin": 1, "aria-valuemax": steps.length, "aria-valuenow": at + 1, children: steps.map((s3, i4) => /* @__PURE__ */ u3("span", { class: i4 <= at ? "on" : "" }, s3)) })
    ] }),
    step === "want" ? /* @__PURE__ */ u3(S, { children: [
      head("What do you want most?", "Pick one. You can change it later."),
      /* @__PURE__ */ u3("div", { class: "pk-list", role: "radiogroup", "aria-label": "Main goal", children: WANTS.map((w3) => /* @__PURE__ */ u3(Choice, { on: a3.want === w3.id, title: w3.label, sub: w3.line, onClick: () => {
        set({ want: w3.id, pick: w3.profiles.length === 1 ? w3.profiles[0] : null, longestRun: a3.longestRun });
        setChosen(null);
        go(w3.profiles.length === 1 ? "fit" : "pick");
      } }, w3.id)) })
    ] }) : null,
    step === "pick" ? /* @__PURE__ */ u3(S, { children: [
      head("Which sounds most like you?", "We'll check it fits your week next."),
      /* @__PURE__ */ u3("div", { class: "pk-list", role: "radiogroup", "aria-label": "Closest match", children: cards.map((x2) => {
        const q2 = profileById(x2);
        return /* @__PURE__ */ u3(Choice, { on: a3.pick === x2, title: q2.me, sub: `${q2.name} \xB7 ${q2.days[0] === q2.days[1] ? q2.days[0] : `${q2.days[0]}\u2013${q2.days[1]}`} days \xB7 ${q2.minutes[0]}\u2013${q2.minutes[1]} min`, extra: p3.sample(x2).join(" \xB7 "), onClick: () => {
          set({ pick: x2, ...x2 === "first_steps" ? { experience: "never" } : a3.want === "strength" || a3.want === "muscle" || x2 === "lean_strong" ? { experience: a3.experience === "never" ? "some" : a3.experience } : {} });
          setChosen(null);
          go("fit");
        } }, x2);
      }) })
    ] }) : null,
    step === "fit" ? /* @__PURE__ */ u3(S, { children: [
      head("Fit it to your week", "Be honest. A plan you can keep beats a perfect one."),
      /* @__PURE__ */ u3("h2", { class: "pk-label", id: "pk-days", children: "Which days can you train?" }),
      /* @__PURE__ */ u3("div", { class: "pk-days", role: "group", "aria-labelledby": "pk-days", children: WEEK.map((d3) => /* @__PURE__ */ u3("button", { type: "button", role: "checkbox", "aria-checked": a3.days.includes(d3), "aria-label": DOW[d3], class: `pk-dayb ${a3.days.includes(d3) ? "on" : ""}`, onClick: () => set({ days: toggle(a3.days, d3) }), children: DOW[d3] }, d3)) }),
      a3.days.length < 3 ? /* @__PURE__ */ u3("p", { class: "pk-note", role: "status", children: "Pick at least 3 days. Every plan needs three." }) : null,
      /* @__PURE__ */ u3("h2", { class: "pk-label", children: "How long is a session?" }),
      /* @__PURE__ */ u3("div", { class: "pk-chips", role: "radiogroup", "aria-label": "Session length", children: [30, 45, 60, 75, 90].map((m3) => /* @__PURE__ */ u3(Chip, { on: a3.minutes === m3, label: `${m3} min`, onClick: () => set({ minutes: m3 }) }, m3)) }),
      /* @__PURE__ */ u3("h2", { class: "pk-label", children: "Have you lifted weights before?" }),
      /* @__PURE__ */ u3("div", { class: "pk-chips", role: "radiogroup", "aria-label": "Lifting experience", children: [["never", "Not really"], ["some", "On and off"], ["regular", "Yes, regularly"]].map(([v3, l3]) => /* @__PURE__ */ u3(Chip, { on: a3.experience === v3, label: l3, onClick: () => set({ experience: v3 }) }, v3)) }),
      /* @__PURE__ */ u3("h2", { class: "pk-label", children: "What can you train with?" }),
      /* @__PURE__ */ u3("div", { class: "pk-chips", role: "radiogroup", "aria-label": "Where you train", children: PLACES.map(([k3, l3, inv]) => /* @__PURE__ */ u3(Chip, { on: inv.length === a3.equip.length && inv.every((x2) => a3.equip.includes(x2)), label: l3, onClick: () => set({ equip: inv }) }, k3)) }),
      /* @__PURE__ */ u3("details", { class: "pk-more", children: [
        /* @__PURE__ */ u3("summary", { children: "Choose exact equipment" }),
        /* @__PURE__ */ u3("div", { class: "pk-chips", children: EQUIP2.map(([k3, l3]) => /* @__PURE__ */ u3(Chip, { role: "checkbox", on: a3.equip.includes(k3), label: l3, onClick: () => {
          const n2 = toggle(a3.equip.filter((x2) => x2 !== "bodyweight"), k3);
          set({ equip: n2.length ? n2 : ["bodyweight"] });
        } }, k3)) })
      ] }),
      asks.includes("test_type") ? /* @__PURE__ */ u3(S, { children: [
        /* @__PURE__ */ u3("h2", { class: "pk-label", children: "Which test?" }),
        /* @__PURE__ */ u3("div", { class: "pk-list", role: "radiogroup", "aria-label": "Test type", children: TEST_TYPES.map((t3) => /* @__PURE__ */ u3(Choice, { on: a3.test === t3.id, title: t3.label, sub: t3.line, onClick: () => set({ test: t3.id }) }, t3.id)) })
      ] }) : null,
      asks.includes("cardio") ? /* @__PURE__ */ u3(S, { children: [
        /* @__PURE__ */ u3("h2", { class: "pk-label", children: "Running, or something gentler on the joints?" }),
        /* @__PURE__ */ u3("div", { class: "pk-chips", role: "radiogroup", "aria-label": "Cardio type", children: [
          /* @__PURE__ */ u3(Chip, { on: a3.cardio === "run", label: "Running", onClick: () => set({ cardio: "run" }) }),
          /* @__PURE__ */ u3(Chip, { on: a3.cardio === "low", label: "Bike, row or walk", onClick: () => set({ cardio: "low" }) })
        ] })
      ] }) : null,
      asks.includes("longest_run") ? /* @__PURE__ */ u3(S, { children: [
        /* @__PURE__ */ u3("h2", { class: "pk-label", children: "Longest run in the last 30 days" }),
        /* @__PURE__ */ u3("div", { class: "pk-chips", role: "radiogroup", "aria-label": "Longest recent run", children: RUNS.map(([v3, l3]) => /* @__PURE__ */ u3(Chip, { on: a3.longestRun === v3, label: l3, onClick: () => set({ longestRun: v3 }) }, v3)) })
      ] }) : null,
      asks.includes("event_date") ? /* @__PURE__ */ u3("label", { class: "pk-field", children: [
        "Race, meet or test date (optional)",
        /* @__PURE__ */ u3("input", { type: "date", class: "pk-date", min: p3.today, value: a3.eventDate, onInput: (e3) => set({ eventDate: e3.target.value }) })
      ] }) : null,
      asks.includes("focus") ? /* @__PURE__ */ u3(S, { children: [
        /* @__PURE__ */ u3("h2", { class: "pk-label", children: "Want extra work anywhere?" }),
        /* @__PURE__ */ u3("div", { class: "pk-chips", role: "radiogroup", "aria-label": "Focus muscle", children: FOCUS_OPTIONS.map((f4) => /* @__PURE__ */ u3(Chip, { on: a3.focus === f4.id, label: f4.label, onClick: () => set({ focus: f4.id }) }, f4.id)) })
      ] }) : null,
      p3.mode === "signup" ? /* @__PURE__ */ u3("label", { class: "pk-field", children: [
        "Body weight in ",
        p3.weightUnit,
        " (optional, for your starting loads)",
        /* @__PURE__ */ u3("input", { type: "number", inputmode: "decimal", class: "pk-weight", min: "0", value: a3.weight || "", onInput: (e3) => set({ weight: Number(e3.target.value) || 0 }) })
      ] }) : null,
      /* @__PURE__ */ u3("button", { type: "button", class: "pk-primary", disabled: !fitOk, onClick: next, children: "Continue" })
    ] }) : null,
    step === "safety" ? /* @__PURE__ */ u3(S, { children: [
      head("Quick safety check", "Do any of these apply? We don't save these answers, only whether to keep your plan gentle."),
      /* @__PURE__ */ u3("div", { class: "pk-list", role: "group", "aria-label": "Health conditions", children: [
        HEALTH.map(([k3, l3]) => /* @__PURE__ */ u3("button", { type: "button", role: "checkbox", "aria-checked": a3.health.includes(k3), class: `pk-choice ${a3.health.includes(k3) ? "on" : ""}`, onClick: () => set({ health: toggle(a3.health, k3), cleared: "" }), children: /* @__PURE__ */ u3("span", { class: "pk-choice-title", children: l3 }) }, k3)),
        /* @__PURE__ */ u3("button", { type: "button", role: "checkbox", "aria-checked": !a3.health.length, class: `pk-choice ${a3.health.length ? "" : "on"}`, onClick: () => set({ health: [], cleared: "" }), children: /* @__PURE__ */ u3("span", { class: "pk-choice-title", children: "None of these" }) })
      ] }),
      needsClearance(a3.health) ? /* @__PURE__ */ u3(S, { children: [
        a3.health.includes("symptoms") ? /* @__PURE__ */ u3("p", { class: "pk-note", children: "See a doctor about these before you train. Get emergency help if chest pain or fainting is happening now." }) : null,
        /* @__PURE__ */ u3("h2", { class: "pk-label", children: "Has a doctor said hard exercise is OK?" }),
        /* @__PURE__ */ u3("div", { class: "pk-chips", role: "radiogroup", "aria-label": "Medical clearance", children: [
          /* @__PURE__ */ u3(Chip, { on: a3.cleared === "yes", label: "Yes", onClick: () => set({ cleared: "yes" }) }),
          /* @__PURE__ */ u3(Chip, { on: a3.cleared === "no", label: "Not yet", onClick: () => set({ cleared: "no" }) })
        ] }),
        a3.cleared === "no" ? /* @__PURE__ */ u3("p", { class: "pk-note", children: "We'll leave out hard efforts and tests. Please check with a doctor before you start." }) : null
      ] }) : null,
      a3.health.includes("injury") ? /* @__PURE__ */ u3("p", { class: "pk-note", children: "Skip or swap anything that hurts. Every exercise has a Swap button." }) : null,
      /* @__PURE__ */ u3("h2", { class: "pk-label", children: "Pregnancy" }),
      /* @__PURE__ */ u3("div", { class: "pk-chips", role: "radiogroup", "aria-label": "Pregnancy", children: [["general", "Doesn't apply"], ["pregnancy", "Pregnant"], ["postpartum", "Recently gave birth"]].map(([v3, l3]) => /* @__PURE__ */ u3(Chip, { on: a3.life === v3, label: l3, onClick: () => set({ life: v3 }) }, v3)) }),
      a3.life !== "general" ? /* @__PURE__ */ u3("p", { class: "pk-note", children: "We'll adjust your sessions. Follow your doctor or midwife's advice first." }) : null,
      /* @__PURE__ */ u3("button", { type: "button", class: "pk-primary", disabled: !safeOk, onClick: next, children: "See my plan" })
    ] }) : null,
    step === "plan" ? planStep() : null
  ] });
}
function mountProgramPicker(container, props) {
  R(/* @__PURE__ */ u3(ProgramPicker, { ...props }), container);
}
function unmountProgramPicker(container) {
  R(null, container);
}

// src/ui/home-kit.tsx
var GROUPS = [
  ["Weights", [["dumbbell", "Dumbbells"], ["kettlebell", "Kettlebell"], ["barbell", "Barbell and plates"], ["bands", "Resistance bands"]]],
  ["Stands and bars", [["bench", "Bench"], ["rack", "Squat rack or stands"], ["pullup_bar", "Pull-up bar"], ["dip_bars", "Dip bars"], ["box", "Sturdy jump box"]]],
  ["Machines and cardio", [["cable", "Cable machine"], ["machine", "Leg or chest machines"], ["treadmill", "Treadmill"], ["bike", "Exercise bike"], ["rower", "Rowing machine"], ["jump_rope", "Jump rope"], ["medball", "Medicine ball"]]]
];
var KIT_NAMES = Object.fromEntries(GROUPS.flatMap((g2) => g2[1].map((x2) => [x2[0], x2[1]])));
var KG = 2.2046226;
function HomeKitSheet(p3) {
  const [step, setStep] = d2(p3.ask ? "ask" : "kit");
  const [kit, setKit] = d2(p3.saved || p3.guess || { have: [], db: 0, kb: 0 }), [bar, setBar] = d2(p3.bar);
  const show = (lb) => lb > 0 ? String(Math.round((p3.metric ? lb / KG : lb) * 10) / 10) : "";
  const read2 = (v4) => {
    const n2 = Math.max(0, Number(v4) || 0);
    return p3.metric ? n2 * KG : n2;
  };
  const unit = p3.metric ? "kg" : "lb", has = (k3) => kit.have.includes(k3);
  const flip = (k3) => setKit({ ...kit, have: has(k3) ? kit.have.filter((x2) => x2 !== k3) : [...kit.have, k3] });
  if (step === "ask") return /* @__PURE__ */ u3(Sheet, { title: "Where are you training?", onClose: p3.onClose, children: [
    /* @__PURE__ */ u3("p", { class: "k-sub", children: "We'll remember. You can change it on Today." }),
    /* @__PURE__ */ u3("div", { class: "hg-choice", children: [
      /* @__PURE__ */ u3("button", { type: "button", class: "hg-opt", "data-act": "gym", onClick: p3.onGym, children: /* @__PURE__ */ u3("span", { children: [
        /* @__PURE__ */ u3("span", { class: "hg-opt-tt", children: "At a gym" }),
        /* @__PURE__ */ u3("span", { class: "hg-opt-ds", children: "Use the plan as written" })
      ] }) }),
      /* @__PURE__ */ u3("button", { type: "button", class: "hg-opt", "data-act": "home", onClick: () => p3.saved ? p3.onHome(p3.saved, p3.bar) : setStep("kit"), children: /* @__PURE__ */ u3("span", { children: [
        /* @__PURE__ */ u3("span", { class: "hg-opt-tt", children: "At home" }),
        /* @__PURE__ */ u3("span", { class: "hg-opt-ds", children: p3.saved ? summary(p3.saved) : "Tell us what you have and we'll fit the plan to it" })
      ] }) })
    ] }),
    p3.saved ? /* @__PURE__ */ u3("button", { type: "button", class: "link-btn", "data-act": "edit", onClick: () => setStep("kit"), children: "Change my home equipment" }) : null
  ] });
  const v3 = p3.preview(kit, bar);
  return /* @__PURE__ */ u3(Sheet, { title: "What do you have at home?", onClose: p3.onClose, full: true, children: [
    /* @__PURE__ */ u3("p", { class: "k-sub", children: "Tick only what you can use. Every home workout will stick to it, with a bodyweight version when nothing fits." }),
    GROUPS.map(([name2, items]) => /* @__PURE__ */ u3("fieldset", { class: "hk-group", children: [
      /* @__PURE__ */ u3("legend", { children: name2 }),
      items.map(([k3, label]) => /* @__PURE__ */ u3("label", { class: "hk-item", children: [
        /* @__PURE__ */ u3("input", { type: "checkbox", "data-gear": k3, checked: has(k3), onChange: () => flip(k3) }),
        /* @__PURE__ */ u3("span", { children: label })
      ] }, k3))
    ] }, name2)),
    has("dumbbell") || has("kettlebell") ? /* @__PURE__ */ u3("div", { class: "rec-fields", children: [
      has("dumbbell") ? /* @__PURE__ */ u3("label", { class: "k-field", children: [
        "Heaviest dumbbell, each (",
        unit,
        ")",
        /* @__PURE__ */ u3("input", { type: "number", inputmode: "decimal", min: "0", "data-max": "db", placeholder: "No limit", value: show(kit.db), onChange: (e3) => setKit({ ...kit, db: read2(e3.target.value) }) })
      ] }) : null,
      has("kettlebell") ? /* @__PURE__ */ u3("label", { class: "k-field", children: [
        "Heaviest kettlebell (",
        unit,
        ")",
        /* @__PURE__ */ u3("input", { type: "number", inputmode: "decimal", min: "0", "data-max": "kb", placeholder: "No limit", value: show(kit.kb), onChange: (e3) => setKit({ ...kit, kb: read2(e3.target.value) }) })
      ] }) : null
    ] }) : null,
    has("barbell") ? /* @__PURE__ */ u3("fieldset", { class: "hk-group", children: [
      /* @__PURE__ */ u3("legend", { children: "Your bar and plates" }),
      /* @__PURE__ */ u3("label", { class: "k-field", children: [
        "Bar weight (",
        unit,
        ")",
        /* @__PURE__ */ u3("input", { type: "number", inputmode: "decimal", min: "0", step: "0.5", value: show(bar.barLb), onChange: (e3) => setBar({ ...bar, barLb: read2(e3.target.value) }) })
      ] }),
      /* @__PURE__ */ u3("div", { class: "k-seg", role: "radiogroup", "aria-label": "Plates marked in", children: ["lb", "kg"].map((u4) => /* @__PURE__ */ u3("button", { type: "button", role: "radio", "aria-checked": bar.unit === u4, class: bar.unit === u4 ? "on" : "", onClick: () => setBar({ ...bar, unit: u4 }), children: [
        "Plates in ",
        u4
      ] }, u4)) }),
      p3.sizes[bar.unit].map((w3) => {
        const n2 = bar.pairs[bar.unit][w3] || 0, set = (x2) => setBar({ ...bar, pairs: { ...bar.pairs, [bar.unit]: { ...bar.pairs[bar.unit], [w3]: Math.max(0, Math.min(6, x2)) } } });
        return /* @__PURE__ */ u3("div", { class: "hg-plate-row", children: [
          /* @__PURE__ */ u3("div", { class: "hg-plate-name", children: [
            w3,
            " ",
            bar.unit,
            /* @__PURE__ */ u3("span", { children: n2 === 1 ? "1 pair" : `${n2} pairs` })
          ] }),
          /* @__PURE__ */ u3("div", { class: "hg-stepper", children: [
            /* @__PURE__ */ u3("button", { type: "button", "aria-label": `Fewer ${w3} ${bar.unit} pairs`, onClick: () => set(n2 - 1), children: "\u2212" }),
            /* @__PURE__ */ u3("button", { type: "button", "aria-label": `More ${w3} ${bar.unit} pairs`, onClick: () => set(n2 + 1), children: "+" })
          ] })
        ] }, w3);
      }),
      /* @__PURE__ */ u3("p", { class: "k-sub", role: "status", children: v3.loads })
    ] }) : null,
    v3.items.length ? /* @__PURE__ */ u3("div", { class: "hg-preview", role: "status", children: [
      /* @__PURE__ */ u3("b", { children: v3.title }),
      /* @__PURE__ */ u3("ul", { children: v3.items.map((x2) => /* @__PURE__ */ u3("li", { children: x2 }, x2)) })
    ] }) : null,
    /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-main hk-save", onClick: () => p3.onHome(kit, bar), children: p3.saveLabel })
  ] });
}
function summary(kit) {
  if (!kit) return "Not set";
  const n2 = kit.have.map((k3) => KIT_NAMES[k3]).filter(Boolean).map((x2, i4) => i4 ? x2.toLowerCase() : x2);
  if (!n2.length) return "Bodyweight only";
  return n2.length > 3 ? `${n2.slice(0, 2).join(", ")} and ${n2.length - 2} more` : n2.length === 1 ? n2[0] : `${n2.slice(0, -1).join(", ")} and ${n2[n2.length - 1]}`;
}
function mountHomeKit(c3, p3) {
  R(/* @__PURE__ */ u3(HomeKitSheet, { ...p3 }), c3);
}

// src/ui/health-import.tsx
function HealthImport(p3) {
  const [setup, setSetup] = d2(!p3.ready), [paste, setPaste] = d2(false), [text, setText2] = d2("");
  const [busy, setBusy] = d2(false), [asking, setAsking] = d2(false), [res, setRes] = d2(null);
  const take = async (t3) => {
    setBusy(true);
    try {
      setRes(await p3.add(t3));
    } finally {
      setBusy(false);
    }
  };
  const read2 = async () => {
    let t3 = "";
    setAsking(true);
    try {
      t3 = await p3.readClipboard();
    } catch {
      setPaste(true);
      setRes({ ok: false, lines: [], notes: ["Your phone didn't let us read the clipboard. Paste it below instead."] });
      return;
    } finally {
      setAsking(false);
    }
    await take(t3);
  };
  if (res && res.ok) return /* @__PURE__ */ u3(Sheet, { title: "Added from your watch", onClose: p3.onClose, children: [
    /* @__PURE__ */ u3("ul", { class: "hi-list", children: res.lines.map((l3) => /* @__PURE__ */ u3("li", { children: l3 }, l3)) }),
    res.notes.map((n2) => /* @__PURE__ */ u3("p", { class: "k-sub", children: n2 }, n2)),
    /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-main", onClick: p3.onClose, children: "Done" }),
    /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", onClick: () => {
      p3.onUndo();
      p3.onClose();
    }, children: "Undo" })
  ] });
  return /* @__PURE__ */ u3(Sheet, { title: "Add from Apple Health", onClose: p3.onClose, children: setup ? /* @__PURE__ */ u3(S, { children: [
    /* @__PURE__ */ u3("p", { class: "k-sub", children: "Adds your heart rate, workout time, active calories and steps. An Apple Shortcut copies the last 24 hours, and this app reads the copy." }),
    /* @__PURE__ */ u3("h3", { class: "hi-h", children: "Set it up once, on your iPhone" }),
    /* @__PURE__ */ u3("ol", { class: "hi-steps", children: [
      /* @__PURE__ */ u3("li", { children: [
        p3.onShare ? "Tap Get it, then Save to Files, then Save. Open the Files app, tap Hybrid Health, then Add Shortcut." : "Tap Get it, then Download. Tap the button beside the web address (it shows a blue arrow), then Downloads, Hybrid Health and Add Shortcut.",
        /* @__PURE__ */ u3("div", { class: "k-row", children: [
          p3.onShare ? /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", onClick: p3.onShare, children: "Get it" }) : /* @__PURE__ */ u3("a", { class: "k-btn", href: p3.getUrl, target: "_blank", rel: "noopener", children: "Get it" }),
          /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", onClick: p3.onCopyLink, children: "Copy link" })
        ] }),
        p3.onIphone ? /* @__PURE__ */ u3("small", { children: p3.onShare ? "It can take a few seconds to open. If it doesn't, copy the link and open it in Safari." : "If nothing downloads, copy the link and open it in Safari." }) : /* @__PURE__ */ u3("small", { children: "You're not on an iPhone. Copy the link and open it in Safari there." })
      ] }),
      /* @__PURE__ */ u3("li", { children: "Open iPhone Settings \u2192 Apps \u2192 Shortcuts \u2192 Advanced, and turn on Allow Sharing Large Amounts of Data." }),
      /* @__PURE__ */ u3("li", { children: "The first run asks about heart rate, active energy and steps, one at a time. Turn on the switch, tap Allow, and pick Past 30 Days. When it asks to copy, tap Always Allow. It can pause for half a minute between questions." })
    ] }),
    /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-main", onClick: () => setSetup(false), children: "I've done this" })
  ] }) : /* @__PURE__ */ u3(S, { children: [
    /* @__PURE__ */ u3("ol", { class: "hi-steps", children: [
      /* @__PURE__ */ u3("li", { children: [
        "Run the Shortcut, and wait until it says Copied. If it says sharing is not allowed, do step 2 of Setup steps.",
        /* @__PURE__ */ u3("div", { class: "k-row", children: /* @__PURE__ */ u3("a", { class: "k-btn", href: p3.runUrl, children: "Run the Shortcut" }) })
      ] }),
      /* @__PURE__ */ u3("li", { children: [
        "Come back here",
        p3.onShare ? " (tap \u25C0 Hybrid at the top left)" : "",
        " and add it. If your iPhone asks, tap Paste."
      ] })
    ] }),
    res ? res.notes.map((n2) => /* @__PURE__ */ u3("p", { class: "k-err", role: "alert", children: n2 }, n2)) : null,
    paste ? /* @__PURE__ */ u3("label", { class: "k-field", children: [
      "Paste here",
      /* @__PURE__ */ u3("textarea", { rows: 4, value: text, onInput: (e3) => setText2(e3.target.value) })
    ] }) : null,
    /* @__PURE__ */ u3("button", { type: "button", class: "k-btn k-btn-main", disabled: busy || paste && !text.trim(), onClick: () => paste ? take(text) : read2(), children: busy ? "Reading\u2026" : asking ? "Tap Paste when it shows" : "Add it" }),
    /* @__PURE__ */ u3("div", { class: "k-row", children: [
      paste ? null : /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", onClick: () => setPaste(true), children: "Paste it myself" }),
      /* @__PURE__ */ u3("button", { type: "button", class: "k-btn", onClick: () => setSetup(true), children: "Setup steps" })
    ] }),
    /* @__PURE__ */ u3("p", { class: "k-sub", children: "For heart rate and time, start a workout on your watch when you train, and end it when you finish. Give your phone a minute to catch up." })
  ] }) });
}
function mountHealthImport(c3, p3) {
  R(/* @__PURE__ */ u3(HealthImport, { ...p3 }), c3);
}
export {
  AchievementsWall,
  Ask,
  BarChart,
  BodyMetrics,
  BodyPhotos,
  CalibrationSheet,
  CoachCard,
  ExerciseCard,
  FocusShell,
  HealthImport,
  HomeKitSheet,
  KIT_NAMES,
  LineChart,
  MatchBoard,
  PartnerApp,
  PartnerEntry,
  PartnerLobby,
  PersonalRecords,
  PlanView,
  ProfileSettings,
  ProgramPicker,
  ReadinessCard,
  SchedulePlanner,
  SessionFeelCard,
  SessionPlayer,
  SessionRecord,
  SessionSummary,
  SharedBlockProposal,
  SocialView,
  StrengthProgress,
  WarmupChecklist,
  WorkoutTools,
  configFromAnswers,
  dragToClose,
  summary as homeKitSummary,
  isGentle,
  mountAchievements,
  mountAsk,
  mountBodyMetrics,
  mountBodyPhotos,
  mountCalibrationSheet,
  mountCoachCard,
  mountExerciseCard,
  mountFocusShell,
  mountGoalSheet,
  mountHealthImport,
  mountHistory,
  mountHomeKit,
  mountMatchBoard,
  mountPartnerApp,
  mountPartnerEntry,
  mountPartnerLobby,
  mountPersonalRecords,
  mountPlan,
  mountProfileSettings,
  mountProgramPicker,
  mountProgress,
  mountReadinessCard,
  mountRecordSheet,
  mountSchedulePlanner,
  mountSessionFeelCard,
  mountSessionPlayer,
  mountSessionSummary,
  mountSharedBlockProposal,
  mountSocial,
  mountStrengthProgress,
  mountTestSheet,
  mountWarmupChecklist,
  mountWorkoutToolsCard,
  needsClearance,
  questionsFor,
  setText,
  unmountProgramPicker,
  unmountSessionPlayer,
  weeksText
};
