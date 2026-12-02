/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Pe = globalThis, Fe = Pe.ShadowRoot && (Pe.ShadyCSS === void 0 || Pe.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Ze = Symbol(), Qe = /* @__PURE__ */ new WeakMap();
let ft = class {
  constructor(e, i, s) {
    if (this._$cssResult$ = !0, s !== Ze) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = i;
  }
  get styleSheet() {
    let e = this.o;
    const i = this.t;
    if (Fe && e === void 0) {
      const s = i !== void 0 && i.length === 1;
      s && (e = Qe.get(i)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), s && Qe.set(i, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Ot = (t) => new ft(typeof t == "string" ? t : t + "", void 0, Ze), I = (t, ...e) => {
  const i = t.length === 1 ? t[0] : e.reduce((s, a, o) => s + ((n) => {
    if (n._$cssResult$ === !0) return n.cssText;
    if (typeof n == "number") return n;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + n + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(a) + t[o + 1], t[0]);
  return new ft(i, t, Ze);
}, Ct = (t, e) => {
  if (Fe) t.adoptedStyleSheets = e.map((i) => i instanceof CSSStyleSheet ? i : i.styleSheet);
  else for (const i of e) {
    const s = document.createElement("style"), a = Pe.litNonce;
    a !== void 0 && s.setAttribute("nonce", a), s.textContent = i.cssText, t.appendChild(s);
  }
}, Xe = Fe ? (t) => t : (t) => t instanceof CSSStyleSheet ? ((e) => {
  let i = "";
  for (const s of e.cssRules) i += s.cssText;
  return Ot(i);
})(t) : t;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Mt, defineProperty: Nt, getOwnPropertyDescriptor: Pt, getOwnPropertyNames: Tt, getOwnPropertySymbols: Dt, getPrototypeOf: zt } = Object, Q = globalThis, et = Q.trustedTypes, Ht = et ? et.emptyScript : "", Le = Q.reactiveElementPolyfillSupport, _e = (t, e) => t, Te = { toAttribute(t, e) {
  switch (e) {
    case Boolean:
      t = t ? Ht : null;
      break;
    case Object:
    case Array:
      t = t == null ? t : JSON.stringify(t);
  }
  return t;
}, fromAttribute(t, e) {
  let i = t;
  switch (e) {
    case Boolean:
      i = t !== null;
      break;
    case Number:
      i = t === null ? null : Number(t);
      break;
    case Object:
    case Array:
      try {
        i = JSON.parse(t);
      } catch {
        i = null;
      }
  }
  return i;
} }, qe = (t, e) => !Mt(t, e), tt = { attribute: !0, type: String, converter: Te, reflect: !1, useDefault: !1, hasChanged: qe };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), Q.litPropertyMetadata ?? (Q.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let pe = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, i = tt) {
    if (i.state && (i.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((i = Object.create(i)).wrapped = !0), this.elementProperties.set(e, i), !i.noAccessor) {
      const s = Symbol(), a = this.getPropertyDescriptor(e, s, i);
      a !== void 0 && Nt(this.prototype, e, a);
    }
  }
  static getPropertyDescriptor(e, i, s) {
    const { get: a, set: o } = Pt(this.prototype, e) ?? { get() {
      return this[i];
    }, set(n) {
      this[i] = n;
    } };
    return { get: a, set(n) {
      const c = a == null ? void 0 : a.call(this);
      o == null || o.call(this, n), this.requestUpdate(e, c, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? tt;
  }
  static _$Ei() {
    if (this.hasOwnProperty(_e("elementProperties"))) return;
    const e = zt(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(_e("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(_e("properties"))) {
      const i = this.properties, s = [...Tt(i), ...Dt(i)];
      for (const a of s) this.createProperty(a, i[a]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const i = litPropertyMetadata.get(e);
      if (i !== void 0) for (const [s, a] of i) this.elementProperties.set(s, a);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [i, s] of this.elementProperties) {
      const a = this._$Eu(i, s);
      a !== void 0 && this._$Eh.set(a, i);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const i = [];
    if (Array.isArray(e)) {
      const s = new Set(e.flat(1 / 0).reverse());
      for (const a of s) i.unshift(Xe(a));
    } else e !== void 0 && i.push(Xe(e));
    return i;
  }
  static _$Eu(e, i) {
    const s = i.attribute;
    return s === !1 ? void 0 : typeof s == "string" ? s : typeof e == "string" ? e.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    var e;
    this._$ES = new Promise((i) => this.enableUpdating = i), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), (e = this.constructor.l) == null || e.forEach((i) => i(this));
  }
  addController(e) {
    var i;
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(e), this.renderRoot !== void 0 && this.isConnected && ((i = e.hostConnected) == null || i.call(e));
  }
  removeController(e) {
    var i;
    (i = this._$EO) == null || i.delete(e);
  }
  _$E_() {
    const e = /* @__PURE__ */ new Map(), i = this.constructor.elementProperties;
    for (const s of i.keys()) this.hasOwnProperty(s) && (e.set(s, this[s]), delete this[s]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Ct(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    var e;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (e = this._$EO) == null || e.forEach((i) => {
      var s;
      return (s = i.hostConnected) == null ? void 0 : s.call(i);
    });
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    var e;
    (e = this._$EO) == null || e.forEach((i) => {
      var s;
      return (s = i.hostDisconnected) == null ? void 0 : s.call(i);
    });
  }
  attributeChangedCallback(e, i, s) {
    this._$AK(e, s);
  }
  _$ET(e, i) {
    var o;
    const s = this.constructor.elementProperties.get(e), a = this.constructor._$Eu(e, s);
    if (a !== void 0 && s.reflect === !0) {
      const n = (((o = s.converter) == null ? void 0 : o.toAttribute) !== void 0 ? s.converter : Te).toAttribute(i, s.type);
      this._$Em = e, n == null ? this.removeAttribute(a) : this.setAttribute(a, n), this._$Em = null;
    }
  }
  _$AK(e, i) {
    var o, n;
    const s = this.constructor, a = s._$Eh.get(e);
    if (a !== void 0 && this._$Em !== a) {
      const c = s.getPropertyOptions(a), r = typeof c.converter == "function" ? { fromAttribute: c.converter } : ((o = c.converter) == null ? void 0 : o.fromAttribute) !== void 0 ? c.converter : Te;
      this._$Em = a;
      const d = r.fromAttribute(i, c.type);
      this[a] = d ?? ((n = this._$Ej) == null ? void 0 : n.get(a)) ?? d, this._$Em = null;
    }
  }
  requestUpdate(e, i, s, a = !1, o) {
    var n;
    if (e !== void 0) {
      const c = this.constructor;
      if (a === !1 && (o = this[e]), s ?? (s = c.getPropertyOptions(e)), !((s.hasChanged ?? qe)(o, i) || s.useDefault && s.reflect && o === ((n = this._$Ej) == null ? void 0 : n.get(e)) && !this.hasAttribute(c._$Eu(e, s)))) return;
      this.C(e, i, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, i, { useDefault: s, reflect: a, wrapped: o }, n) {
    s && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, n ?? i ?? this[e]), o !== !0 || n !== void 0) || (this._$AL.has(e) || (this.hasUpdated || s || (i = void 0), this._$AL.set(e, i)), a === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (i) {
      Promise.reject(i);
    }
    const e = this.scheduleUpdate();
    return e != null && await e, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    var s;
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [o, n] of this._$Ep) this[o] = n;
        this._$Ep = void 0;
      }
      const a = this.constructor.elementProperties;
      if (a.size > 0) for (const [o, n] of a) {
        const { wrapped: c } = n, r = this[o];
        c !== !0 || this._$AL.has(o) || r === void 0 || this.C(o, void 0, n, r);
      }
    }
    let e = !1;
    const i = this._$AL;
    try {
      e = this.shouldUpdate(i), e ? (this.willUpdate(i), (s = this._$EO) == null || s.forEach((a) => {
        var o;
        return (o = a.hostUpdate) == null ? void 0 : o.call(a);
      }), this.update(i)) : this._$EM();
    } catch (a) {
      throw e = !1, this._$EM(), a;
    }
    e && this._$AE(i);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    var i;
    (i = this._$EO) == null || i.forEach((s) => {
      var a;
      return (a = s.hostUpdated) == null ? void 0 : a.call(s);
    }), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(e) {
    return !0;
  }
  update(e) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((i) => this._$ET(i, this[i]))), this._$EM();
  }
  updated(e) {
  }
  firstUpdated(e) {
  }
};
pe.elementStyles = [], pe.shadowRootOptions = { mode: "open" }, pe[_e("elementProperties")] = /* @__PURE__ */ new Map(), pe[_e("finalized")] = /* @__PURE__ */ new Map(), Le == null || Le({ ReactiveElement: pe }), (Q.reactiveElementVersions ?? (Q.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const $e = globalThis, st = (t) => t, De = $e.trustedTypes, it = De ? De.createPolicy("lit-html", { createHTML: (t) => t }) : void 0, yt = "$lit$", K = `lit$${Math.random().toFixed(9).slice(2)}$`, _t = "?" + K, Lt = `<${_t}>`, oe = document, ke = () => oe.createComment(""), Se = (t) => t === null || typeof t != "object" && typeof t != "function", Ke = Array.isArray, Rt = (t) => Ke(t) || typeof (t == null ? void 0 : t[Symbol.iterator]) == "function", Re = `[ 	
\f\r]`, ye = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, at = /-->/g, nt = />/g, ae = RegExp(`>|${Re}(?:([^\\s"'>=/]+)(${Re}*=${Re}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), rt = /'/g, ot = /"/g, $t = /^(?:script|style|textarea|title)$/i, xt = (t) => (e, ...i) => ({ _$litType$: t, strings: e, values: i }), l = xt(1), Bt = xt(2), ve = Symbol.for("lit-noChange"), M = Symbol.for("lit-nothing"), lt = /* @__PURE__ */ new WeakMap(), ne = oe.createTreeWalker(oe, 129);
function wt(t, e) {
  if (!Ke(t) || !t.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return it !== void 0 ? it.createHTML(e) : e;
}
const It = (t, e) => {
  const i = t.length - 1, s = [];
  let a, o = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", n = ye;
  for (let c = 0; c < i; c++) {
    const r = t[c];
    let d, p, u = -1, h = 0;
    for (; h < r.length && (n.lastIndex = h, p = n.exec(r), p !== null); ) h = n.lastIndex, n === ye ? p[1] === "!--" ? n = at : p[1] !== void 0 ? n = nt : p[2] !== void 0 ? ($t.test(p[2]) && (a = RegExp("</" + p[2], "g")), n = ae) : p[3] !== void 0 && (n = ae) : n === ae ? p[0] === ">" ? (n = a ?? ye, u = -1) : p[1] === void 0 ? u = -2 : (u = n.lastIndex - p[2].length, d = p[1], n = p[3] === void 0 ? ae : p[3] === '"' ? ot : rt) : n === ot || n === rt ? n = ae : n === at || n === nt ? n = ye : (n = ae, a = void 0);
    const b = n === ae && t[c + 1].startsWith("/>") ? " " : "";
    o += n === ye ? r + Lt : u >= 0 ? (s.push(d), r.slice(0, u) + yt + r.slice(u) + K + b) : r + K + (u === -2 ? c : b);
  }
  return [wt(t, o + (t[i] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), s];
};
class Ae {
  constructor({ strings: e, _$litType$: i }, s) {
    let a;
    this.parts = [];
    let o = 0, n = 0;
    const c = e.length - 1, r = this.parts, [d, p] = It(e, i);
    if (this.el = Ae.createElement(d, s), ne.currentNode = this.el.content, i === 2 || i === 3) {
      const u = this.el.content.firstChild;
      u.replaceWith(...u.childNodes);
    }
    for (; (a = ne.nextNode()) !== null && r.length < c; ) {
      if (a.nodeType === 1) {
        if (a.hasAttributes()) for (const u of a.getAttributeNames()) if (u.endsWith(yt)) {
          const h = p[n++], b = a.getAttribute(u).split(K), y = /([.?@])?(.*)/.exec(h);
          r.push({ type: 1, index: o, name: y[2], strings: b, ctor: y[1] === "." ? Vt : y[1] === "?" ? Ut : y[1] === "@" ? Gt : ze }), a.removeAttribute(u);
        } else u.startsWith(K) && (r.push({ type: 6, index: o }), a.removeAttribute(u));
        if ($t.test(a.tagName)) {
          const u = a.textContent.split(K), h = u.length - 1;
          if (h > 0) {
            a.textContent = De ? De.emptyScript : "";
            for (let b = 0; b < h; b++) a.append(u[b], ke()), ne.nextNode(), r.push({ type: 2, index: ++o });
            a.append(u[h], ke());
          }
        }
      } else if (a.nodeType === 8) if (a.data === _t) r.push({ type: 2, index: o });
      else {
        let u = -1;
        for (; (u = a.data.indexOf(K, u + 1)) !== -1; ) r.push({ type: 7, index: o }), u += K.length - 1;
      }
      o++;
    }
  }
  static createElement(e, i) {
    const s = oe.createElement("template");
    return s.innerHTML = e, s;
  }
}
function be(t, e, i = t, s) {
  var n, c;
  if (e === ve) return e;
  let a = s !== void 0 ? (n = i._$Co) == null ? void 0 : n[s] : i._$Cl;
  const o = Se(e) ? void 0 : e._$litDirective$;
  return (a == null ? void 0 : a.constructor) !== o && ((c = a == null ? void 0 : a._$AO) == null || c.call(a, !1), o === void 0 ? a = void 0 : (a = new o(t), a._$AT(t, i, s)), s !== void 0 ? (i._$Co ?? (i._$Co = []))[s] = a : i._$Cl = a), a !== void 0 && (e = be(t, a._$AS(t, e.values), a, s)), e;
}
class jt {
  constructor(e, i) {
    this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = i;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(e) {
    const { el: { content: i }, parts: s } = this._$AD, a = ((e == null ? void 0 : e.creationScope) ?? oe).importNode(i, !0);
    ne.currentNode = a;
    let o = ne.nextNode(), n = 0, c = 0, r = s[0];
    for (; r !== void 0; ) {
      if (n === r.index) {
        let d;
        r.type === 2 ? d = new Oe(o, o.nextSibling, this, e) : r.type === 1 ? d = new r.ctor(o, r.name, r.strings, this, e) : r.type === 6 && (d = new Wt(o, this, e)), this._$AV.push(d), r = s[++c];
      }
      n !== (r == null ? void 0 : r.index) && (o = ne.nextNode(), n++);
    }
    return ne.currentNode = oe, a;
  }
  p(e) {
    let i = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(e, s, i), i += s.strings.length - 2) : s._$AI(e[i])), i++;
  }
}
class Oe {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, i, s, a) {
    this.type = 2, this._$AH = M, this._$AN = void 0, this._$AA = e, this._$AB = i, this._$AM = s, this.options = a, this._$Cv = (a == null ? void 0 : a.isConnected) ?? !0;
  }
  get parentNode() {
    let e = this._$AA.parentNode;
    const i = this._$AM;
    return i !== void 0 && (e == null ? void 0 : e.nodeType) === 11 && (e = i.parentNode), e;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(e, i = this) {
    e = be(this, e, i), Se(e) ? e === M || e == null || e === "" ? (this._$AH !== M && this._$AR(), this._$AH = M) : e !== this._$AH && e !== ve && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Rt(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== M && Se(this._$AH) ? this._$AA.nextSibling.data = e : this.T(oe.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var o;
    const { values: i, _$litType$: s } = e, a = typeof s == "number" ? this._$AC(e) : (s.el === void 0 && (s.el = Ae.createElement(wt(s.h, s.h[0]), this.options)), s);
    if (((o = this._$AH) == null ? void 0 : o._$AD) === a) this._$AH.p(i);
    else {
      const n = new jt(a, this), c = n.u(this.options);
      n.p(i), this.T(c), this._$AH = n;
    }
  }
  _$AC(e) {
    let i = lt.get(e.strings);
    return i === void 0 && lt.set(e.strings, i = new Ae(e)), i;
  }
  k(e) {
    Ke(this._$AH) || (this._$AH = [], this._$AR());
    const i = this._$AH;
    let s, a = 0;
    for (const o of e) a === i.length ? i.push(s = new Oe(this.O(ke()), this.O(ke()), this, this.options)) : s = i[a], s._$AI(o), a++;
    a < i.length && (this._$AR(s && s._$AB.nextSibling, a), i.length = a);
  }
  _$AR(e = this._$AA.nextSibling, i) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, i); e !== this._$AB; ) {
      const a = st(e).nextSibling;
      st(e).remove(), e = a;
    }
  }
  setConnected(e) {
    var i;
    this._$AM === void 0 && (this._$Cv = e, (i = this._$AP) == null || i.call(this, e));
  }
}
class ze {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, i, s, a, o) {
    this.type = 1, this._$AH = M, this._$AN = void 0, this.element = e, this.name = i, this._$AM = a, this.options = o, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = M;
  }
  _$AI(e, i = this, s, a) {
    const o = this.strings;
    let n = !1;
    if (o === void 0) e = be(this, e, i, 0), n = !Se(e) || e !== this._$AH && e !== ve, n && (this._$AH = e);
    else {
      const c = e;
      let r, d;
      for (e = o[0], r = 0; r < o.length - 1; r++) d = be(this, c[s + r], i, r), d === ve && (d = this._$AH[r]), n || (n = !Se(d) || d !== this._$AH[r]), d === M ? e = M : e !== M && (e += (d ?? "") + o[r + 1]), this._$AH[r] = d;
    }
    n && !a && this.j(e);
  }
  j(e) {
    e === M ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Vt extends ze {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === M ? void 0 : e;
  }
}
class Ut extends ze {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== M);
  }
}
class Gt extends ze {
  constructor(e, i, s, a, o) {
    super(e, i, s, a, o), this.type = 5;
  }
  _$AI(e, i = this) {
    if ((e = be(this, e, i, 0) ?? M) === ve) return;
    const s = this._$AH, a = e === M && s !== M || e.capture !== s.capture || e.once !== s.once || e.passive !== s.passive, o = e !== M && (s === M || a);
    a && this.element.removeEventListener(this.name, this, s), o && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var i;
    typeof this._$AH == "function" ? this._$AH.call(((i = this.options) == null ? void 0 : i.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Wt {
  constructor(e, i, s) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = i, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    be(this, e);
  }
}
const Be = $e.litHtmlPolyfillSupport;
Be == null || Be(Ae, Oe), ($e.litHtmlVersions ?? ($e.litHtmlVersions = [])).push("3.3.3");
const Ft = (t, e, i) => {
  const s = (i == null ? void 0 : i.renderBefore) ?? e;
  let a = s._$litPart$;
  if (a === void 0) {
    const o = (i == null ? void 0 : i.renderBefore) ?? null;
    s._$litPart$ = a = new Oe(e.insertBefore(ke(), o), o, void 0, i ?? {});
  }
  return a._$AI(t), a;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const re = globalThis;
class P extends pe {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var i;
    const e = super.createRenderRoot();
    return (i = this.renderOptions).renderBefore ?? (i.renderBefore = e.firstChild), e;
  }
  update(e) {
    const i = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Ft(i, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    var e;
    super.connectedCallback(), (e = this._$Do) == null || e.setConnected(!0);
  }
  disconnectedCallback() {
    var e;
    super.disconnectedCallback(), (e = this._$Do) == null || e.setConnected(!1);
  }
  render() {
    return ve;
  }
}
var gt;
P._$litElement$ = !0, P.finalized = !0, (gt = re.litElementHydrateSupport) == null || gt.call(re, { LitElement: P });
const Ie = re.litElementPolyfillSupport;
Ie == null || Ie({ LitElement: P });
(re.litElementVersions ?? (re.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Z = (t) => (e, i) => {
  i !== void 0 ? i.addInitializer(() => {
    customElements.define(t, e);
  }) : customElements.define(t, e);
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Zt = { attribute: !0, type: String, converter: Te, reflect: !1, hasChanged: qe }, qt = (t = Zt, e, i) => {
  const { kind: s, metadata: a } = i;
  let o = globalThis.litPropertyMetadata.get(a);
  if (o === void 0 && globalThis.litPropertyMetadata.set(a, o = /* @__PURE__ */ new Map()), s === "setter" && ((t = Object.create(t)).wrapped = !0), o.set(i.name, t), s === "accessor") {
    const { name: n } = i;
    return { set(c) {
      const r = e.get.call(this);
      e.set.call(this, c), this.requestUpdate(n, r, t, !0, c);
    }, init(c) {
      return c !== void 0 && this.C(n, void 0, t, c), c;
    } };
  }
  if (s === "setter") {
    const { name: n } = i;
    return function(c) {
      const r = this[n];
      e.call(this, c), this.requestUpdate(n, r, t, !0, c);
    };
  }
  throw Error("Unsupported decorator location: " + s);
};
function f(t) {
  return (e, i) => typeof i == "object" ? qt(t, e, i) : ((s, a, o) => {
    const n = a.hasOwnProperty(o);
    return a.constructor.createProperty(o, s), n ? Object.getOwnPropertyDescriptor(a, o) : void 0;
  })(t, e, i);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function m(t) {
  return f({ ...t, state: !0, attribute: !1 });
}
const Kt = "dawn_and_dusk_schedules", ct = "dawn-and-dusk-schedules-panel", Jt = "Schedules", Yt = "Dawn & Dusk Schedules";
function dt(t) {
  const e = t == null ? void 0 : t.domain;
  return typeof e == "string" && e.length > 0 ? e : Kt;
}
class Qt {
  constructor(e, i) {
    this.hass = e, this.domain = dt(i == null ? void 0 : i.config);
  }
  updateHass(e, i) {
    this.hass = e, this.domain = dt(i == null ? void 0 : i.config);
  }
  async list() {
    return this.hass.callWS({
      type: `${this.domain}/list`
    });
  }
  async subscribe(e) {
    const i = await this.list(), s = await this.hass.connection.subscribeMessage(
      (a) => e(a),
      { type: `${this.domain}/subscribe` }
    );
    return { initial: i, unsub: s };
  }
  async createSchedule(e) {
    return (await this.hass.callWS({
      type: `${this.domain}/create`,
      schedule: e
    })).snapshot;
  }
  async updateSchedule(e, i) {
    return (await this.hass.callWS({
      type: `${this.domain}/update`,
      schedule_id: e,
      schedule: i
    })).snapshot;
  }
  async deleteSchedule(e) {
    return (await this.hass.callWS({
      type: `${this.domain}/delete`,
      schedule_id: e
    })).snapshot;
  }
  async toggleSchedule(e, i) {
    return (await this.hass.callWS({
      type: `${this.domain}/toggle`,
      schedule_id: e,
      ...i !== void 0 ? { enabled: i } : {}
    })).snapshot;
  }
  async previewSun(e, i) {
    return this.hass.callWS({
      type: `${this.domain}/preview_sun`,
      time_spec: e,
      ...i ? { weekdays: i } : {}
    });
  }
  async runSchedulePhase(e, i) {
    return this.hass.callWS({
      type: `${this.domain}/run_schedule`,
      schedule_id: e,
      phase: i
    });
  }
  async testActions(e, i) {
    return this.hass.callWS({
      type: `${this.domain}/test_actions`,
      actions: e,
      ...i ? { schedule_id: i } : {}
    });
  }
  async updateSettings(e) {
    return this.hass.callWS({
      type: `${this.domain}/settings/update`,
      ...e
    });
  }
  async renameEntities(e, i) {
    return this.hass.callWS({
      type: `${this.domain}/rename_entities`,
      schedule_id: e,
      new_name: i
    });
  }
}
const G = I`
  :host {
    --cs-bg: var(--primary-background-color, #f4f6f9);
    --cs-card: var(--card-background-color, #ffffff);
    --cs-surface: var(--secondary-background-color, #eef2f6);
    --cs-text: var(--primary-text-color, #1e293b);
    --cs-text-muted: var(--secondary-text-color, #64748b);
    --cs-primary: var(--primary-color, #03a9f4);
    --cs-accent: var(--accent-color, #ff9800);
    --cs-divider: var(--divider-color, rgba(148, 163, 184, 0.25));
    --cs-success: var(--success-color, #16a34a);
    --cs-warning: var(--warning-color, #f59e0b);
    --cs-error: var(--error-color, #dc2626);
    --cs-radius: var(--ha-card-border-radius, 12px);
    --cs-shadow: var(--ha-card-box-shadow, 0 1px 4px rgba(15, 23, 42, 0.08));
    color: var(--cs-text);
    font-family: var(--paper-font-body1_-_font-family, Roboto, system-ui, -apple-system, sans-serif);
    box-sizing: border-box;
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    border: 1px solid var(--cs-divider);
    background: var(--cs-card);
    color: var(--cs-text);
    border-radius: 8px;
    padding: 7px 12px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: background 0.15s ease, border-color 0.15s ease, opacity 0.15s ease;
    font-family: inherit;
    line-height: 1.2;
    touch-action: manipulation;
  }

  .btn:hover:not(:disabled) {
    background: var(--cs-surface);
  }

  .btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .btn-primary {
    background: var(--cs-primary);
    color: #ffffff;
    border-color: var(--cs-primary);
  }

  .btn-primary:hover:not(:disabled) {
    filter: brightness(1.08);
    background: var(--cs-primary);
  }

  .btn-danger {
    color: var(--cs-error);
    border-color: color-mix(in srgb, var(--cs-error) 35%, transparent);
  }

  .btn-danger:hover:not(:disabled) {
    background: color-mix(in srgb, var(--cs-error) 10%, transparent);
  }

  .btn-icon {
    padding: 6px;
    min-width: 32px;
    min-height: 32px;
    border-radius: 8px;
  }

  .btn-sm {
    padding: 4px 9px;
    min-height: 32px;
    font-size: 12px;
  }

  .pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 9px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 500;
    background: var(--cs-surface);
    color: var(--cs-text-muted);
    border: 1px solid var(--cs-divider);
  }

  .pill-active {
    background: color-mix(in srgb, var(--cs-success) 16%, transparent);
    color: var(--cs-success);
    border-color: color-mix(in srgb, var(--cs-success) 40%, transparent);
  }

  .pill-sun {
    background: color-mix(in srgb, var(--cs-accent) 14%, transparent);
    color: color-mix(in srgb, var(--cs-accent) 85%, var(--cs-text));
    border-color: color-mix(in srgb, var(--cs-accent) 35%, transparent);
  }

  .pill-warn {
    background: color-mix(in srgb, var(--cs-warning) 15%, transparent);
    color: var(--cs-warning);
    border-color: color-mix(in srgb, var(--cs-warning) 35%, transparent);
  }

  .input,
  .select,
  .textarea {
    width: 100%;
    padding: 8px 10px;
    border-radius: 8px;
    border: 1px solid var(--cs-divider);
    background: var(--cs-bg);
    color: var(--cs-text);
    font-family: inherit;
    font-size: 13px;
  }

  .input:focus,
  .select:focus,
  .textarea:focus {
    outline: 2px solid color-mix(in srgb, var(--cs-primary) 45%, transparent);
    border-color: var(--cs-primary);
  }

  .field-label {
    display: block;
    font-size: 12px;
    font-weight: 600;
    color: var(--cs-text-muted);
    margin-bottom: 4px;
  }

  /* Native-style toggle switch */
  .toggle-switch {
    position: relative;
    display: inline-block;
    width: 40px;
    height: 22px;
    flex-shrink: 0;
  }

  .toggle-switch input {
    opacity: 0;
    width: 0;
    height: 0;
  }

  .toggle-slider {
    position: absolute;
    cursor: pointer;
    inset: 0;
    background: color-mix(in srgb, var(--cs-text-muted) 35%, transparent);
    transition: 0.2s;
    border-radius: 999px;
  }

  .toggle-slider::before {
    position: absolute;
    content: "";
    height: 16px;
    width: 16px;
    left: 3px;
    bottom: 3px;
    background: #ffffff;
    transition: 0.2s;
    border-radius: 50%;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
  }

  .toggle-switch input:checked + .toggle-slider {
    background: var(--cs-primary);
  }

  .toggle-switch input:checked + .toggle-slider::before {
    transform: translateX(18px);
  }

  .toggle-switch input:disabled + .toggle-slider {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .toggle-slider {
    touch-action: manipulation;
  }

  @media (max-width: 640px), (pointer: coarse) {
    .input,
    .select,
    .textarea {
      font-size: 16px;
      min-height: 44px;
    }

    .btn {
      min-height: 40px;
    }

    .btn-sm {
      min-height: 36px;
    }

    input[type="checkbox"] {
      width: 20px;
      height: 20px;
      flex-shrink: 0;
    }

    input[type="range"] {
      height: 32px;
    }
  }
`;
function Y(t) {
  return !t || !t.includes(".") ? "" : t.split(".", 1)[0];
}
function Ve(t) {
  var i;
  const e = (i = t.target) == null ? void 0 : i.entity_id;
  return Array.isArray(e) ? e[0] ?? "" : typeof e == "string" ? e : "";
}
function Ee(t, e) {
  var a, o;
  if (!e) return "Unknown entity";
  const i = (a = t == null ? void 0 : t.states) == null ? void 0 : a[e], s = (o = i == null ? void 0 : i.attributes) == null ? void 0 : o.friendly_name;
  return typeof s == "string" && s.trim() ? s : e;
}
function kt(t, e) {
  var a, o, n;
  if (!t) return [];
  const i = (n = (o = (a = e == null ? void 0 : e.states) == null ? void 0 : a[t]) == null ? void 0 : o.attributes) == null ? void 0 : n.preset_modes;
  if (!Array.isArray(i)) return [];
  const s = i.filter(
    (c) => typeof c == "string" && c.trim().length > 0
  );
  return s.length === 0 ? [] : s.length === 1 && s[0].toLowerCase() === "none" ? [] : s;
}
function He(t) {
  return t.split(/[_-]+/).filter(Boolean).map((e) => e.charAt(0).toUpperCase() + e.slice(1)).join(" ");
}
function Je(t, e) {
  var c;
  const i = Ve(t), s = i ? Ee(e, i) : (c = t.target) != null && c.area_id ? `Area: ${String(t.target.area_id)}` : t.service || "New Action";
  if (!t.service || !t.service.includes("."))
    return `${s} · No action selected`;
  const [a, o] = t.service.split("."), n = t.data || {};
  if (a === "light") {
    if (o === "turn_off") return `${s} · Off`;
    const r = [];
    return typeof n.brightness_pct == "number" ? r.push(`${n.brightness_pct}%`) : typeof n.brightness == "number" && r.push(`${Math.round(n.brightness / 255 * 100)}%`), typeof n.kelvin == "number" ? r.push(`${n.kelvin}K`) : typeof n.color_temp_kelvin == "number" && r.push(`${n.color_temp_kelvin}K`), Array.isArray(n.rgb_color) && r.push(`RGB(${n.rgb_color.join(",")})`), o === "toggle" ? `${s} · Toggle` : r.length ? `${s} · ${r.join(" ")}` : `${s} · On`;
  }
  if (a === "cover")
    return o === "set_cover_position" && typeof n.position == "number" ? `${s} · ${n.position}%` : `${s} · ${o.replace(/_/g, " ")}`;
  if (a === "climate") {
    const r = [];
    return n.hvac_mode && r.push(String(n.hvac_mode)), typeof n.temperature == "number" && r.push(`${n.temperature}°`), typeof n.preset_mode == "string" && n.preset_mode && r.push(He(n.preset_mode)), r.length ? `${s} · ${r.join(" ")}` : o === "turn_off" ? `${s} · Off` : o === "turn_on" ? `${s} · On` : `${s} · ${o}`;
  }
  if (a === "fan" && o === "set_percentage" && typeof n.percentage == "number")
    return `${s} · ${n.percentage}%`;
  if (a === "media_player")
    return o === "volume_set" && typeof n.volume_level == "number" ? `${s} · Vol ${Math.round(n.volume_level * 100)}%` : `${s} · ${o.replace("media_", "").replace(/_/g, " ")}`;
  if (a === "lock") {
    if (o === "lock") return `${s} · Lock`;
    if (o === "unlock") return `${s} · Unlock`;
  }
  return a === "scene" && o === "turn_on" ? `${s} · Activate` : a === "script" && o === "turn_on" ? `${s} · Run` : o === "turn_on" ? `${s} · On` : o === "turn_off" ? `${s} · Off` : o === "toggle" ? `${s} · Toggle` : i ? `${s} · ${t.service}` : t.service;
}
const Xt = /* @__PURE__ */ new Set([
  "sensor",
  "binary_sensor",
  "sun",
  "zone",
  "person",
  "device_tracker",
  "weather",
  "geo_location",
  "calendar"
]);
function es(t) {
  const e = Y(t);
  if (!e || Xt.has(e))
    return {
      service: "",
      target: { entity_id: t },
      data: {}
    };
  switch (e) {
    case "light":
      return {
        service: "light.turn_on",
        target: { entity_id: t },
        data: {}
      };
    case "cover":
      return {
        service: "cover.open_cover",
        target: { entity_id: t },
        data: {}
      };
    case "climate":
      return {
        service: "climate.set_temperature",
        target: { entity_id: t },
        data: { hvac_mode: "heat", temperature: 21 }
      };
    case "fan":
      return {
        service: "fan.turn_on",
        target: { entity_id: t },
        data: {}
      };
    case "media_player":
      return {
        service: "media_player.turn_on",
        target: { entity_id: t },
        data: {}
      };
    case "lock":
      return {
        service: "lock.lock",
        target: { entity_id: t },
        data: {}
      };
    case "scene":
      return {
        service: "scene.turn_on",
        target: { entity_id: t },
        data: {}
      };
    case "script":
      return {
        service: "script.turn_on",
        target: { entity_id: t },
        data: {}
      };
    default:
      return {
        service: `${e}.turn_on`,
        target: { entity_id: t },
        data: {}
      };
  }
}
function St(t) {
  if (!Array.isArray(t) || t.length < 3) return "#ffb347";
  const e = (i) => Math.max(0, Math.min(255, Number(i) || 0)).toString(16).padStart(2, "0");
  return `#${e(t[0])}${e(t[1])}${e(t[2])}`;
}
function At(t) {
  const e = t.replace("#", "");
  return e.length !== 6 ? [255, 179, 71] : [
    parseInt(e.slice(0, 2), 16),
    parseInt(e.slice(2, 4), 16),
    parseInt(e.slice(4, 6), 16)
  ];
}
function ts(t) {
  var s, a, o;
  const e = [];
  let i = 0;
  for (const n of t) {
    const [c, r] = n.service.split("."), d = { ...n.target || {} };
    if (!c || !r || c === "scene" || c === "script") {
      i += 1;
      continue;
    }
    if (r === "turn_on")
      e.push({ service: `${c}.turn_off`, target: d, data: {} });
    else if (r === "turn_off")
      e.push({ service: `${c}.turn_on`, target: d, data: {} });
    else if (r === "toggle")
      e.push({ service: `${c}.toggle`, target: d, data: {} });
    else if (c === "cover")
      if (r === "open_cover")
        e.push({ service: "cover.close_cover", target: d, data: {} });
      else if (r === "close_cover")
        e.push({ service: "cover.open_cover", target: d, data: {} });
      else if (r === "set_cover_position") {
        const p = Number(((s = n.data) == null ? void 0 : s.position) ?? 100);
        e.push({
          service: p > 0 ? "cover.close_cover" : "cover.open_cover",
          target: d,
          data: {}
        });
      } else
        i += 1;
    else if (c === "lock")
      r === "lock" ? e.push({ service: "lock.unlock", target: d, data: {} }) : r === "unlock" ? e.push({ service: "lock.lock", target: d, data: {} }) : i += 1;
    else if (c === "media_player")
      r === "media_play" ? e.push({ service: "media_player.media_pause", target: d, data: {} }) : r === "media_pause" ? e.push({ service: "media_player.media_play", target: d, data: {} }) : i += 1;
    else if (c === "fan" && r === "set_percentage") {
      const p = Number(((a = n.data) == null ? void 0 : a.percentage) ?? 50);
      e.push({
        service: p > 0 ? "fan.turn_off" : "fan.turn_on",
        target: d,
        data: {}
      });
    } else c === "climate" && (r === "set_temperature" || r === "set_hvac_mode" || r === "set_preset_mode") ? e.push({
      service: ((o = n.data) == null ? void 0 : o.hvac_mode) === "off" ? "climate.turn_on" : "climate.turn_off",
      target: d,
      data: {}
    }) : i += 1;
  }
  return { actions: e, skippedCount: i };
}
function ue(t) {
  if (Array.isArray(t))
    return t.map(ue);
  if (t !== null && typeof t == "object") {
    const e = {};
    for (const i of Object.keys(t).sort())
      e[i] = ue(t[i]);
    return e;
  }
  return t;
}
function ss(t, e) {
  if (t.length !== e.length) return !1;
  for (let i = 0; i < t.length; i += 1) {
    const s = t[i], a = e[i];
    if (s.service !== a.service || JSON.stringify(ue(s.target || {})) !== JSON.stringify(ue(a.target || {})) || JSON.stringify(ue(s.data || {})) !== JSON.stringify(ue(a.data || {})))
      return !1;
  }
  return !0;
}
const pt = {
  "mdi:calendar-clock": "M15 13h1.5v2.82l2.44 1.41-.75 1.3L15 16.69V13m4-5H5v11h4.67c-.43-.91-.67-1.93-.67-3a7 7 0 0 1 7-7c1.07 0 2.09.24 3 .67V8M5 21a2 2 0 0 1-2-2V5c0-1.11.89-2 2-2h1V1h2v2h8V1h2v2h1a2 2 0 0 1 2 2v6.1c1.24 1.26 2 2.99 2 4.9a7 7 0 0 1-7 7c-1.91 0-3.64-.76-4.9-2H5m11-11.5A4.5 4.5 0 1 0 20.5 14 4.5 4.5 0 0 0 16 9.5Z",
  "mdi:plus": "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2Z",
  "mdi:pencil": "M20.71 7.04c.39-.39.39-1.04 0-1.41l-2.34-2.34c-.37-.39-1.02-.39-1.41 0l-1.84 1.83 3.75 3.75M3 17.25V21h3.75L17.81 9.93l-3.75-3.75L3 17.25Z",
  "mdi:delete": "M19 4h-3.5l-1-1h-5l-1 1H5v2h14M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12Z",
  "mdi:content-copy": "M19 21H8V7h11m0-2H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2m-3-4H4a2 2 0 0 0-2 2v14h2V3h12V1Z",
  "mdi:play": "M8 5.14v14l11-7-11-7Z",
  "mdi:cog": "M12 15.5A3.5 3.5 0 0 1 8.5 12 3.5 3.5 0 0 1 12 8.5a3.5 3.5 0 0 1 3.5 3.5 3.5 3.5 0 0 1-3.5 3.5m7.43-2.53c.04-.32.07-.64.07-.97s-.03-.66-.07-1l2.11-1.63c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.31-.61-.22l-2.49 1c-.52-.39-1.06-.73-1.69-.98l-.37-2.65A.506.506 0 0 0 14 2h-4c-.25 0-.46.18-.5.42l-.37 2.65c-.63.25-1.17.59-1.69.98l-2.49-1c-.22-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49.12.64L4.57 11c-.04.34-.07.67-.07 1s.03.65.07.97l-2.11 1.66c-.19.15-.25.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1.01c.52.4 1.06.74 1.69.99l.37 2.65c.04.24.25.42.5.42h4c.25 0 .46-.18.5-.42l.37-2.65c.63-.26 1.17-.59 1.69-.99l2.49 1.01c.22.08.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.66Z",
  "mdi:weather-sunset": "M3 12h4a5 5 0 0 1 10 0h4v2H3v-2m9-9 4 4h-3v3h-2V7H8l4-4M2 16h20v2H2v-2m4 4h12v2H6v-2Z",
  "mdi:weather-sunrise": "M3 12h4a5 5 0 0 1 10 0h4v2H3v-2m9-9v4h3l-4 4-4-4h3V3h2M2 16h20v2H2v-2m4 4h12v2H6v-2Z",
  "mdi:white-balance-sunny": "M12 7a5 5 0 1 0 5 5 5 5 0 0 0-5-5m0-5h2v3h-2V2m0 17h2v3h-2v-3M2 11h3v2H2v-2m17 0h3v2h-3v-2M5.64 4.22l2.12 2.12-1.41 1.42-2.12-2.13 1.41-1.41m12.72 12.72 2.12 2.12-1.41 1.42-2.12-2.13 1.41-1.41m-14.14 2.12 2.12-2.12 1.42 1.41-2.13 2.12-1.41-1.41m12.72-12.72 2.12-2.12 1.42 1.41-2.13 2.12-1.41-1.41Z",
  "mdi:weather-night": "M17.75 4.09 15.22 6.03l.97 3.06-2.53-1.88-2.53 1.88.97-3.06-2.53-1.94h3.12L12 1l.97 3.09h4.78M12 7a7 7 0 0 0 0 14 7 7 0 0 0 5.66-2.89A7 7 0 0 1 12 7Z",
  "mdi:lightbulb": "M12 2a7 7 0 0 0-4 12.74V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.26A7 7 0 0 0 12 2m-3 17v1a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1v-1H9Z",
  "mdi:menu": "M3 6h18v2H3V6m0 5h18v2H3v-2m0 5h18v2H3v-2Z",
  "mdi:close": "M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41Z",
  "mdi:chevron-down": "M7.41 8.58 12 13.17l4.59-4.59L18 10l-6 6-6-6 1.41-1.42Z",
  "mdi:chevron-up": "M7.41 15.41 12 10.83l4.59 4.58L18 14l-6-6-6 6 1.41 1.41Z",
  "mdi:clock-outline": "M12 20a8 8 0 0 0 8-8 8 8 0 0 0-8-8 8 8 0 0 0-8 8 8 8 0 0 0 8 8m0-18a10 10 0 0 1 10 10 10 10 0 0 1-10 10C6.47 22 2 17.5 2 12A10 10 0 0 1 12 2m.5 5v5.25l4.5 2.67-.75 1.23L11 13V7h1.5Z",
  "mdi:folder-outline": "M20 18H4V8h16m0-2h-8l-2-2H4c-1.11 0-2 .89-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2Z",
  "mdi:view-grid-outline": "M3 11h8V3H3m2 2v4H5V5m8 16h8v-8h-8m2 2v4h-4v-4M3 21h8v-8H3m2 2v4H5v-4m8-16v8h8V3m-2 6h-4V5h4Z",
  "mdi:chart-timeline": "M2 2h2v18h18v2H2V2m5 8h10v3H7v-3m4 5h10v3H11v-3M6 4h11v3H6V4Z",
  "mdi:filter-variant": "M6 13h12v-2H6M3 6v2h18V6M10 18h4v-2h-4v2Z",
  "mdi:shield-account": "M12 1 3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4m0 4a3 3 0 0 1 3 3 3 3 0 0 1-3 3 3 3 0 0 1-3-3 3 3 0 0 1 3-3m5.13 12A9.69 9.69 0 0 1 12 20.92 9.69 9.69 0 0 1 6.87 17c-.34-.5-.63-1-.87-1.58 1.66-1.08 3.74-1.72 6-1.72s4.34.64 6 1.72c-.24.58-.53 1.08-.87 1.58Z",
  "mdi:home-automation": "M12 3 2 12h3v8h6v-6h2v6h6v-8h3L12 3m5 15h-2v-6H9v6H7v-7.81l5-4.5 5 4.5V18Z",
  "mdi:thermostat": "M15 13V5a3 3 0 0 0-6 0v8a5 5 0 1 0 6 0m-3-10a1 1 0 0 1 1 1v3h-2V4a1 1 0 0 1 1-1Z",
  "mdi:blinds": "M20 19V3H4v16H2v2h20v-2h-2M6 5h12v2H6V5m0 4h12v2H6V9m0 4h12v2H6v-2m0 4h12v2H6v-2Z",
  "mdi:fan": "M12 11a1 1 0 0 0-1 1 1 1 0 0 0 1 1 1 1 0 0 0 1-1 1 1 0 0 0-1-1m.5-9c4.5 0 4.6 3.57 2.23 4.75-1.15.58-1.45 1.85-.87 2.91 1.4-1.01 3.77-1.16 5.14.34 1.65 1.8 1.44 4.86-1.5 5.47-1.26.26-2.46-.47-2.92-1.52-.2.22-.43.4-.69.53.97 1.46.79 3.63-.77 4.77-1.89 1.38-4.78.93-5.17-1.99-.18-1.36.73-2.55 1.92-2.94-.18-.24-.32-.51-.42-.81-1.58.78-3.67.35-4.63-1.32-1.19-2.06-.4-4.88 2.57-5.04 1.37-.08 2.45.92 2.74 2.13.26-.15.55-.26.86-.32-.61-1.64.07-3.65 1.89-4.46.41-.18.85-.26 1.3-.26Z",
  "mdi:lamp": "M8 2h8l4 10H4L8 2m3 12h2v5h3v3H8v-3h3v-5Z",
  "mdi:power-plug": "M16 7V3h-2v4h-4V3H8v4h-.01C6.89 7 6 7.89 6 8.99v5.49L9.5 18v3h5v-3l3.5-3.52V9c0-1.1-.9-2-2-2Z",
  "mdi:shield-home": "M12 1 3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4m0 6 5 4.5h-1.5V16h-7v-4.5H7L12 7Z",
  "mdi:television": "M21 17H3V5h18m0-2H3a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5v2h8v-2h5a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Z",
  "mdi:speaker": "M17 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2m-5 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4m0 16a5 5 0 1 1 0-10 5 5 0 0 1 0 10m0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
  "mdi:door": "M8 3a2 2 0 0 0-2 2v16h12V5a2 2 0 0 0-2-2H8m0 2h8v14H8V5m5 6v2h2v-2h-2Z",
  "mdi:garage": "M19 20h-2v-9H7v9H5V9l7-4 7 4v11M8 12h8v2H8v-2m0 4h8v2H8v-2Z",
  "mdi:coffee": "M2 21h18v-2H2M20 8h-2V5h2m0-2H4v10a4 4 0 0 0 4 4h6a4 4 0 0 0 4-4v-3h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Z",
  "mdi:bed": "M19 7H11v7H3V5H1v15h2v-3h18v3h2v-9a4 4 0 0 0-4-4M7 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  "mdi:auto-fix": "M7.5 5.6 5 7l1.4-2.5L5 2l2.5 1.4L10 2 8.6 4.5 10 7 7.5 5.6m12 9.8L22 14l-1.4 2.5L22 19l-2.5-1.4L17 19l1.4-2.5L17 14l2.5 1.4M22 2l-1.4 2.5L22 7l-2.5-1.4L17 7l1.4-2.5L17 2l2.5 1.4L22 2m-8.66 10.78 2.44-2.44-2.12-2.12-2.44 2.44 2.12 2.12m1.03-5.49 2.34 2.34c.39.39.39 1.03 0 1.41L5.7 22.05c-.39.39-1.02.39-1.41 0l-2.34-2.34a.996.996 0 0 1 0-1.41L12.96 7.29a.996.996 0 0 1 1.41 0Z",
  "mdi:magnify": "M9.5 3A6.5 6.5 0 0 1 16 9.5c0 1.61-.59 3.09-1.56 4.23l.27.27h.79l5 5-1.5 1.5-5-5v-.79l-.27-.27A6.516 6.516 0 0 1 9.5 16 6.5 6.5 0 0 1 3 9.5 6.5 6.5 0 0 1 9.5 3m0 2C7 5 5 7 5 9.5S7 14 9.5 14 14 12 14 9.5 12 5 9.5 5Z",
  "mdi:weather-sunset-up": "M3 12h4a5 5 0 0 1 10 0h4v2H3v-2m9-9v4h3l-4 4-4-4h3V3h2M2 16h20v2H2v-2Z",
  "mdi:weather-sunset-down": "M3 12h4a5 5 0 0 1 10 0h4v2H3v-2m9-9 4 4h-3v3h-2V7H8l4-4M2 16h20v2H2v-2Z",
  "mdi:alert-circle-outline": "M11 15h2v2h-2v-2m0-8h2v6h-2V7m1-5C6.47 2 2 6.5 2 12a10 10 0 0 0 10 10 10 10 0 0 0 10-10A10 10 0 0 0 12 2m0 18a8 8 0 0 1-8-8 8 8 0 0 1 8-8 8 8 0 0 1 8 8 8 8 0 0 1-8 8Z"
};
function x(t, e = 18) {
  if (typeof customElements < "u" && customElements.get("ha-icon"))
    return l`<ha-icon
      .icon=${t}
      style="--mdc-icon-size:${e}px; display:inline-flex; align-items:center; justify-content:center;"
    ></ha-icon>`;
  const i = pt[t] ?? pt["mdi:clock-outline"];
  return Bt`<svg
    viewBox="0 0 24 24"
    width="${e}"
    height="${e}"
    fill="currentColor"
    aria-hidden="true"
    style="display:inline-block; vertical-align:middle; flex-shrink:0;"
  ><path d="${i}"></path></svg>`;
}
function he(t) {
  return t.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[’‘]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
}
function Me(t, e, i, s) {
  if (!t) return !0;
  const a = he(s);
  if (!a) return !0;
  const o = t.trim().toLowerCase();
  if (o === `${e}.${a}_${i}`)
    return !0;
  const n = he(s.replace(/['’‘]/g, ""));
  return !!(n && o === `${e}.${n}_${i}`);
}
async function Et(t) {
  if (!t) return !1;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText == "function")
      return await navigator.clipboard.writeText(t), !0;
  } catch {
  }
  try {
    const e = document.createElement("textarea");
    e.value = t, e.setAttribute("readonly", ""), e.style.position = "fixed", e.style.top = "-9999px", e.style.left = "-9999px", document.body.appendChild(e), e.select();
    const i = document.execCommand("copy");
    return document.body.removeChild(e), i;
  } catch {
    return !1;
  }
}
const Ue = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], is = ["M", "T", "W", "T", "F", "S", "S"], ut = [
  { value: "astronomical_dawn", label: "Astronomical Dawn", short: "Astro Dawn", icon: "mdi:weather-night" },
  { value: "nautical_dawn", label: "Nautical Dawn", short: "Naut Dawn", icon: "mdi:weather-sunset-up" },
  { value: "dawn", label: "Civil Dawn", short: "Dawn", icon: "mdi:weather-sunset-up" },
  { value: "sunrise", label: "Sunrise", short: "Sunrise", icon: "mdi:weather-sunrise" },
  { value: "solar_noon", label: "Solar Noon", short: "Solar Noon", icon: "mdi:white-balance-sunny" },
  { value: "sunset", label: "Sunset", short: "Sunset", icon: "mdi:weather-sunset" },
  { value: "dusk", label: "Civil Dusk", short: "Dusk", icon: "mdi:weather-sunset-down" },
  { value: "nautical_dusk", label: "Nautical Dusk", short: "Naut Dusk", icon: "mdi:weather-sunset-down" },
  { value: "astronomical_dusk", label: "Astronomical Dusk", short: "Astro Dusk", icon: "mdi:weather-night" },
  { value: "solar_midnight", label: "Solar Midnight", short: "Solar Midnight", icon: "mdi:weather-night" }
];
function as(t) {
  return ut.find((e) => e.value === t) ?? ut[5];
}
function ns(t) {
  switch (t) {
    case "astronomical_dawn":
      return { category: "dawn", twilight: "astronomical" };
    case "nautical_dawn":
      return { category: "dawn", twilight: "nautical" };
    case "dawn":
      return { category: "dawn", twilight: "civil" };
    case "astronomical_dusk":
      return { category: "dusk", twilight: "astronomical" };
    case "nautical_dusk":
      return { category: "dusk", twilight: "nautical" };
    case "dusk":
      return { category: "dusk", twilight: "civil" };
    case "sunrise":
      return { category: "sunrise", twilight: "civil" };
    case "solar_noon":
      return { category: "solar_noon", twilight: "civil" };
    case "solar_midnight":
      return { category: "solar_midnight", twilight: "civil" };
    case "sunset":
    default:
      return { category: "sunset", twilight: "civil" };
  }
}
function ht(t, e) {
  return t === "dawn" ? e === "astronomical" ? "astronomical_dawn" : e === "nautical" ? "nautical_dawn" : "dawn" : t === "dusk" ? e === "astronomical" ? "astronomical_dusk" : e === "nautical" ? "nautical_dusk" : "dusk" : t;
}
function Ge(t) {
  if (!t) return "--:--";
  if (t.kind === "fixed")
    return t.time || "--:--";
  const e = as(t.sun_event);
  return t.offset_minutes ? t.offset_minutes < 0 ? `${Math.abs(t.offset_minutes)}m before ${e.short}` : `${t.offset_minutes}m after ${e.short}` : e.short;
}
function X(t) {
  if (!t) return "--:--";
  const e = t.match(/T(\d{2}):(\d{2})/);
  if (e) return `${e[1]}:${e[2]}`;
  const i = new Date(t);
  return Number.isNaN(i.getTime()) ? "--:--" : `${String(i.getHours()).padStart(2, "0")}:${String(i.getMinutes()).padStart(2, "0")}`;
}
function U(t, e) {
  if (!t) return "--:--";
  if (t.kind === "fixed")
    return t.time || X(e);
  const i = Ge(t);
  return e ? `${i} · ${X(e)}` : i;
}
function rs(t) {
  const e = [...new Set(t)].sort((i, s) => i - s);
  return e.length === 7 ? "Every day" : e.join(",") === "0,1,2,3,4" ? "Weekdays" : e.join(",") === "5,6" ? "Weekends" : e.map((i) => Ue[i] ?? "?").join(", ");
}
function os(t, e) {
  if (!t) return "No upcoming run";
  const i = new Date(t);
  if (Number.isNaN(i.getTime())) return "Unknown";
  const s = X(t), a = e ? new Date(e) : /* @__PURE__ */ new Date(), o = t.slice(0, 10), n = (e || a.toISOString()).slice(0, 10);
  if (o === n) return `Today ${s}`;
  const c = new Date(a.getTime() + 864e5), r = `${c.getFullYear()}-${String(c.getMonth() + 1).padStart(2, "0")}-${String(c.getDate()).padStart(2, "0")}`;
  return o === r ? `Tomorrow ${s}` : `${i.toLocaleDateString(void 0, { weekday: "short" })} ${s}`;
}
function xe(t) {
  if (!t) return null;
  const e = t.match(/T(\d{2}):(\d{2})/);
  return e ? Number(e[1]) * 60 + Number(e[2]) : null;
}
function vt(t, e, i) {
  var o, n, c, r, d, p, u, h, b, y;
  const s = [], a = (e + 6) % 7;
  for (const $ of t)
    for (const v of $.entries) {
      const g = i.get(`${$.id}:${v.id}`);
      if (v.entry_type === "point") {
        if (!v.weekdays.includes(e)) continue;
        const S = (g == null ? void 0 : g.next_at) ?? (g == null ? void 0 : g.today_at), E = ((o = v.at) == null ? void 0 : o.kind) === "fixed" && v.at.time ? Number(v.at.time.slice(0, 2)) * 60 + Number(v.at.time.slice(3, 5)) : xe(S);
        if (E === null) continue;
        s.push({
          schedule: $,
          entry: v,
          weekday: e,
          startMin: E,
          endMin: E,
          isPoint: !0,
          startLabel: U(v.at, S),
          endLabel: "",
          hasSunStart: ((n = v.at) == null ? void 0 : n.kind) === "sun",
          hasSunEnd: !1,
          isActiveNow: !!(g != null && g.is_active_now)
        });
        continue;
      }
      const C = (g == null ? void 0 : g.today_start) ?? (g == null ? void 0 : g.next_start), w = (g == null ? void 0 : g.today_end) ?? (g == null ? void 0 : g.next_end), _ = ((c = v.start) == null ? void 0 : c.kind) === "fixed" && v.start.time ? Number(v.start.time.slice(0, 2)) * 60 + Number(v.start.time.slice(3, 5)) : xe(C), D = ((r = v.end) == null ? void 0 : r.kind) === "fixed" && v.end.time ? Number(v.end.time.slice(0, 2)) * 60 + Number(v.end.time.slice(3, 5)) : xe(w);
      _ === null || D === null || (v.weekdays.includes(e) && (v.crosses_midnight ? s.push({
        schedule: $,
        entry: v,
        weekday: e,
        startMin: _,
        endMin: 1440,
        isPoint: !1,
        startLabel: U(v.start, C),
        endLabel: U(v.end, w),
        hasSunStart: ((u = v.start) == null ? void 0 : u.kind) === "sun",
        hasSunEnd: ((h = v.end) == null ? void 0 : h.kind) === "sun",
        isActiveNow: !!(g != null && g.is_active_now)
      }) : _ < D && s.push({
        schedule: $,
        entry: v,
        weekday: e,
        startMin: _,
        endMin: D,
        isPoint: !1,
        startLabel: U(v.start, C),
        endLabel: U(v.end, w),
        hasSunStart: ((d = v.start) == null ? void 0 : d.kind) === "sun",
        hasSunEnd: ((p = v.end) == null ? void 0 : p.kind) === "sun",
        isActiveNow: !!(g != null && g.is_active_now)
      })), v.crosses_midnight && v.weekdays.includes(a) && D > 0 && s.push({
        schedule: $,
        entry: v,
        weekday: e,
        startMin: 0,
        endMin: D,
        isPoint: !1,
        startLabel: U(v.start, C),
        endLabel: U(v.end, w),
        hasSunStart: ((b = v.start) == null ? void 0 : b.kind) === "sun",
        hasSunEnd: ((y = v.end) == null ? void 0 : y.kind) === "sun",
        isActiveNow: !!(g != null && g.is_active_now)
      }));
    }
  return s.sort(($, v) => $.startMin - v.startMin);
}
var ls = Object.defineProperty, cs = Object.getOwnPropertyDescriptor, me = (t, e, i, s) => {
  for (var a = s > 1 ? void 0 : s ? cs(e, i) : e, o = t.length - 1, n; o >= 0; o--)
    (n = t[o]) && (a = (s ? n(e, i, a) : n(a)) || a);
  return s && a && ls(e, i, a), a;
};
let ee = class extends P {
  constructor() {
    super(...arguments), this.nowIso = "", this.copiedEntity = !1;
  }
  _dispatch(t, e) {
    this.dispatchEvent(
      new CustomEvent(t, { detail: e, bubbles: !0, composed: !0 })
    );
  }
  async _copyEntityId(t) {
    if (!t) return;
    await Et(t) && (this.copiedEntity = !0, setTimeout(() => {
      this.copiedEntity = !1;
    }, 1500));
  }
  _collectIssues(t) {
    var r, d, p, u;
    const e = [...((r = t.runtime) == null ? void 0 : r.issues) || []], i = !!((d = this.hass) != null && d.states) && Object.keys(this.hass.states).length > 0, s = ((p = this.hass) == null ? void 0 : p.states) || {}, a = /* @__PURE__ */ new Set(), o = (h, b) => {
      !i || !h || s[h] || a.has(h) || (a.add(h), !e.some((y) => y.includes(`'${h}'`)) && e.push(
        `${b} '${h}' was renamed or removed — this schedule needs to be modified.`
      ));
    }, n = (h) => {
      var b, y;
      for (const $ of h || [])
        for (const v of [(b = $.target) == null ? void 0 : b.entity_id, (y = $.data) == null ? void 0 : y.entity_id])
          if (typeof v == "string")
            o(v, "Entity");
          else if (Array.isArray(v))
            for (const g of v)
              typeof g == "string" && o(g, "Entity");
    }, c = (h) => {
      for (const b of h || [])
        (b.type === "state" || b.type === "numeric_state" || b.type === "zone") && b.entity_id && o(b.entity_id, "Condition entity"), b.type === "zone" && b.zone && b.zone.startsWith("zone.") && o(b.zone, "Zone");
    };
    t.area_id && ((u = this.hass) != null && u.areas) && Object.keys(this.hass.areas).length > 0 && !this.hass.areas[t.area_id] && !e.some((h) => h.includes(`'${t.area_id}'`)) && e.push(
      `Area '${t.area_id}' no longer exists — this schedule needs to be modified.`
    ), c(t.conditions);
    for (const h of t.entries || [])
      n(h.start_actions), n(h.end_actions), n(h.actions), c(h.start_conditions), c(h.end_conditions);
    return e;
  }
  _extractSharedActions(t) {
    var d, p, u;
    const e = t.entries || [], i = e.some((h) => h.entry_type === "window"), s = e.find(
      (h) => h.start_actions && h.start_actions.length > 0 || h.actions && h.actions.length > 0
    ), a = e.find(
      (h) => h.entry_type === "window" && h.end_actions && h.end_actions.length > 0
    ), o = s ? s.entry_type === "window" ? s.start_actions : s.actions : [], n = a ? a.end_actions : [], c = e.find(
      (h) => h.start_conditions && h.start_conditions.length > 0
    ), r = e.find(
      (h) => h.entry_type === "window" && h.end_conditions && h.end_conditions.length > 0
    );
    return {
      startActions: o,
      endActions: n,
      hasWindows: i,
      startConditionsCount: ((d = c == null ? void 0 : c.start_conditions) == null ? void 0 : d.length) || 0,
      endConditionsCount: ((p = r == null ? void 0 : r.end_conditions) == null ? void 0 : p.length) || 0,
      legacyGlobalConditionsCount: ((u = t.conditions) == null ? void 0 : u.length) || 0
    };
  }
  _renderActionChips(t, e, i = !1) {
    return l`
      <div class="chips">
        ${t.slice(0, 3).map(
      (s) => l`<span class="pill">${Je(s, this.hass)}</span>`
    )}
        ${t.length > 3 ? l`<span class="pill">+${t.length - 3} more</span>` : ""}
        ${e > 0 ? l`<span class="pill pill-cond ${i ? "pill-warn" : ""}">
              ${e} condition${e > 1 ? "s" : ""}
            </span>` : ""}
      </div>
    `;
  }
  render() {
    var g, C, w, _, D;
    const t = this.schedule, e = t.runtime, i = !!(e != null && e.is_active), s = new Map(
      ((e == null ? void 0 : e.resolved_entries) || []).map((S) => [S.entry_id, S])
    ), {
      startActions: a,
      endActions: o,
      hasWindows: n,
      startConditionsCount: c,
      endConditionsCount: r,
      legacyGlobalConditionsCount: d
    } = this._extractSharedActions(t), p = a.length > 0 || c > 0, u = o.length > 0 || r > 0, h = t.binary_sensor_entity_id || "", b = this._collectIssues(t), y = (e == null ? void 0 : e.last_run_status) === "failed", $ = (e == null ? void 0 : e.last_run_error) || "One or more actions failed to run.", v = b.length > 0 || y;
    return l`
      <article
        class="card ${i ? "active" : ""} ${v ? "has-issue" : ""} ${t.enabled ? "" : "disabled"}"
      >
        <div class="head">
          <div class="title-wrap">
            <div class="icon-badge">${x(t.icon || "mdi:calendar-clock", 20)}</div>
            <div style="min-width:0;">
              <div class="name">${t.name}</div>
              <div class="sub">
                ${i ? l`<span class="pill pill-active">Active Now</span>` : l`<span>${os(e == null ? void 0 : e.next_trigger, this.nowIso)}</span>`}
                ${t.group ? l`<span>· ${t.group}</span>` : ""}
              </div>
            </div>
          </div>

          <label class="toggle-switch" title="Enable / Disable schedule">
            <input
              type="checkbox"
              .checked=${t.enabled}
              ?disabled=${!((g = this.permissions) != null && g.can_toggle)}
              @change=${(S) => this._dispatch("toggle-schedule", {
      scheduleId: t.id,
      enabled: S.target.checked
    })}
            />
            <span class="toggle-slider"></span>
          </label>
        </div>

        ${v ? l`
              <div class="issue-banner" role="alert">
                ${y ? l`
                      <div class="issue-item">
                        ${x("mdi:alert-circle-outline", 15)}
                        <span><strong>Last run failed:</strong> ${$}</span>
                      </div>
                    ` : ""}
                ${b.map(
      (S) => l`
                    <div class="issue-item">
                      ${x("mdi:alert-circle-outline", 15)}
                      <span>${S}</span>
                    </div>
                  `
    )}
              </div>
            ` : ""}

        <div class="entries">
          ${t.entries.map((S) => {
      var de, Ce, ie;
      const E = s.get(S.id), se = ((de = S.start) == null ? void 0 : de.kind) === "sun" || ((Ce = S.end) == null ? void 0 : Ce.kind) === "sun" || ((ie = S.at) == null ? void 0 : ie.kind) === "sun", fe = S.entry_type === "window" ? `${U(S.start, (E == null ? void 0 : E.next_start) ?? (E == null ? void 0 : E.today_start))} → ${U(S.end, (E == null ? void 0 : E.next_end) ?? (E == null ? void 0 : E.today_end))}` : `At ${U(S.at, (E == null ? void 0 : E.next_at) ?? (E == null ? void 0 : E.today_at))}`;
      return l`
              <div class="entry-row">
                <span class="pill ${se ? "pill-sun" : ""}">
                  ${x(se ? "mdi:weather-sunset" : "mdi:clock-outline", 13)}
                  ${fe}
                </span>
                <span style="color:var(--cs-text-muted);">
                  ${rs(S.weekdays)}
                  ${E != null && E.skipped_today ? " · Skipped today (inverted)" : ""}
                </span>
              </div>
            `;
    })}
        </div>

        ${p || u ? l`
              <div class="action-groups">
                ${p ? l`
                      <div class="action-group">
                        <span class="phase-tag phase-start">
                          ${n ? "Start" : "Action"}
                        </span>
                        ${this._renderActionChips(
      a,
      c,
      !!(e && !e.conditions_met)
    )}
                      </div>
                    ` : ""}
                ${u ? l`
                      <div class="action-group">
                        <span class="phase-tag phase-end">End</span>
                        ${this._renderActionChips(o, r)}
                      </div>
                    ` : ""}
              </div>
            ` : ""}

        ${d > 0 || t.tags.length > 0 ? l`
              <div class="chips">
                ${d > 0 ? l`<span class="pill ${e && !e.conditions_met ? "pill-warn" : ""}">
                      ${d} condition${d > 1 ? "s" : ""}
                    </span>` : ""}
                ${t.tags.map((S) => l`<span class="pill">#${S}</span>`)}
              </div>
            ` : ""}

        <div class="footer">
          ${h ? l`
                <button
                  type="button"
                  class="entity-copy-btn ${this.copiedEntity ? "copied" : ""}"
                  title="Click to copy binary_sensor entity ID"
                  @click=${() => this._copyEntityId(h)}
                >
                  <span class="entity-copy-text">
                    ${this.copiedEntity ? "Copied!" : h}
                  </span>
                </button>
              ` : l`<span style="font-size:11px; color:var(--cs-text-muted);">binary_sensor</span>`}

          <div class="actions-bar">
            <button
              type="button"
              class="btn btn-sm"
              @click=${() => this._dispatch("edit-schedule", t)}
            >
              ${(C = this.permissions) != null && C.can_edit ? "Edit" : "View"}
            </button>
            ${((w = this.permissions) == null ? void 0 : w.can_run) ?? ((_ = this.permissions) == null ? void 0 : _.can_toggle) ? (() => {
      const S = a.length > 0 || o.length > 0;
      return l`
                    <button
                      type="button"
                      class="btn btn-icon btn-sm"
                      ?disabled=${!S}
                      title=${S ? "Run actions now" : "No actions configured"}
                      @click=${() => this._dispatch("run-schedule-now", {
        schedule: t,
        startActions: a,
        endActions: o,
        hasWindows: n
      })}
                    >
                      ${x("mdi:play", 14)}
                    </button>
                  `;
    })() : ""}
            ${(D = this.permissions) != null && D.can_edit ? l`
                  <button
                    type="button"
                    class="btn btn-icon btn-sm btn-danger"
                    title="Delete"
                    @click=${() => this._dispatch("delete-schedule", t)}
                  >
                    ${x("mdi:delete", 14)}
                  </button>
                ` : ""}
          </div>
        </div>
      </article>
    `;
  }
};
ee.styles = [
  G,
  I`
      .card {
        background: var(--cs-card);
        border: 1px solid var(--cs-divider);
        border-radius: var(--cs-radius);
        box-shadow: var(--cs-shadow);
        padding: 14px 16px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        transition: border-color 0.15s ease, opacity 0.15s ease;
      }
      .card.active {
        border-color: var(--cs-success);
      }
      .card.has-issue {
        border-color: var(--cs-error);
        box-shadow:
          0 0 0 1px color-mix(in srgb, var(--cs-error) 35%, transparent),
          var(--cs-shadow);
      }
      .card.disabled {
        opacity: 0.65;
      }
      .issue-banner {
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding: 8px 10px;
        border-radius: 8px;
        border: 1px solid color-mix(in srgb, var(--cs-error) 45%, transparent);
        background: color-mix(in srgb, var(--cs-error) 11%, transparent);
        color: var(--cs-error);
        font-size: 12px;
        line-height: 1.35;
      }
      .issue-item {
        display: flex;
        align-items: flex-start;
        gap: 6px;
      }
      .issue-item ha-icon,
      .issue-item svg {
        flex-shrink: 0;
        margin-top: 1px;
      }
      .head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 10px;
      }
      .title-wrap {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
      }
      .icon-badge {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: color-mix(in srgb, var(--cs-primary) 13%, transparent);
        color: var(--cs-primary);
        flex-shrink: 0;
      }
      .card.active .icon-badge {
        background: color-mix(in srgb, var(--cs-success) 16%, transparent);
        color: var(--cs-success);
      }
      .name {
        font-size: 15px;
        font-weight: 600;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .sub {
        font-size: 12px;
        color: var(--cs-text-muted);
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .entries {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .entry-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        background: var(--cs-bg);
        border-radius: 8px;
        padding: 6px 10px;
        font-size: 12px;
      }
      .action-groups {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 8px 10px;
        border-radius: 8px;
        background: var(--cs-bg);
        border: 1px solid var(--cs-divider);
      }
      .action-group {
        display: flex;
        align-items: flex-start;
        gap: 8px;
      }
      .action-group + .action-group {
        padding-top: 6px;
        border-top: 1px dashed var(--cs-divider);
      }
      .phase-tag {
        font-size: 10px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        padding: 3px 7px;
        border-radius: 6px;
        flex-shrink: 0;
        margin-top: 2px;
      }
      .phase-start {
        background: color-mix(in srgb, var(--cs-primary) 14%, transparent);
        color: var(--cs-primary);
      }
      .phase-end {
        background: color-mix(in srgb, var(--cs-accent) 16%, transparent);
        color: color-mix(in srgb, var(--cs-accent) 85%, var(--cs-text));
      }
      .pill-cond {
        background: color-mix(in srgb, var(--cs-primary) 8%, var(--cs-surface));
      }
      .chips {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding-top: 6px;
        border-top: 1px solid var(--cs-divider);
      }
      .entity-copy-btn {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        min-width: 0;
        max-width: 100%;
        padding: 3px 7px;
        margin-left: -7px;
        border: 1px solid transparent;
        border-radius: 6px;
        background: transparent;
        color: var(--cs-text-muted);
        font-size: 11px;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        cursor: pointer;
        text-align: left;
        touch-action: manipulation;
      }
      .entity-copy-btn:hover {
        background: var(--cs-surface);
        border-color: var(--cs-divider);
        color: var(--cs-text);
      }
      .entity-copy-btn.copied {
        color: var(--cs-success);
        font-weight: 600;
      }
      .entity-copy-text {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .actions-bar {
        display: flex;
        align-items: center;
        gap: 4px;
        flex-shrink: 0;
      }
    `
];
me([
  f({ attribute: !1 })
], ee.prototype, "schedule", 2);
me([
  f({ attribute: !1 })
], ee.prototype, "permissions", 2);
me([
  f({ attribute: !1 })
], ee.prototype, "hass", 2);
me([
  f({ type: String })
], ee.prototype, "nowIso", 2);
me([
  m()
], ee.prototype, "copiedEntity", 2);
ee = me([
  Z("cs-schedule-card")
], ee);
function J(t) {
  if (t instanceof Error && t.message)
    return t.message;
  if (typeof t == "string" && t.trim())
    return t;
  if (t && typeof t == "object") {
    const i = t;
    if (typeof i.message == "string" && i.message.trim())
      return i.message;
    if (typeof i.error == "string" && i.error.trim())
      return i.error;
    if (typeof i.code == "string" && i.code.trim())
      return i.code;
    try {
      const s = JSON.stringify(t);
      if (s && s !== "{}")
        return s;
    } catch {
    }
  }
  const e = String(t || "An unexpected error occurred.");
  return e === "[object Object]" ? "An unexpected error occurred." : e;
}
var ds = Object.defineProperty, ps = Object.getOwnPropertyDescriptor, q = (t, e, i, s) => {
  for (var a = s > 1 ? void 0 : s ? ps(e, i) : e, o = t.length - 1, n; o >= 0; o--)
    (n = t[o]) && (a = (s ? n(e, i, a) : n(a)) || a);
  return s && a && ds(e, i, a), a;
};
const us = {
  light: "mdi:lightbulb",
  switch: "mdi:power-plug",
  cover: "mdi:blinds",
  climate: "mdi:thermostat",
  fan: "mdi:fan",
  media_player: "mdi:television",
  person: "mdi:shield-account",
  sun: "mdi:white-balance-sunny"
};
let B = class extends P {
  constructor() {
    super(...arguments), this.value = "", this.placeholder = "Search entity by name or ID...", this.clearOnSelect = !1, this.disabled = !1, this.open = !1, this.query = "", this.highlightIdx = 0, this._onDocPointerDown = (t) => {
      t.composedPath().includes(this) || (this.open = !1, this.clearOnSelect || (this.query = ""));
    };
  }
  connectedCallback() {
    super.connectedCallback(), document.addEventListener("pointerdown", this._onDocPointerDown);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), document.removeEventListener("pointerdown", this._onDocPointerDown);
  }
  _getMatches() {
    var s;
    const t = ((s = this.hass) == null ? void 0 : s.states) || {}, e = this.query.trim().toLowerCase();
    return Object.keys(t).map((a) => ({
      entity_id: a,
      name: Ee(this.hass, a),
      domain: Y(a)
    })).filter((a) => e ? a.name.toLowerCase().includes(e) || a.entity_id.toLowerCase().includes(e) : !0).sort((a, o) => a.name.localeCompare(o.name) || a.entity_id.localeCompare(o.entity_id)).slice(0, 100);
  }
  _pick(t) {
    this.open = !1, this.query = "", this.highlightIdx = 0, this.dispatchEvent(
      new CustomEvent("entity-selected", {
        detail: t,
        bubbles: !0,
        composed: !0
      })
    );
  }
  _onKeyDown(t, e) {
    if (!this.open && (t.key === "ArrowDown" || t.key === "Enter")) {
      this.open = !0;
      return;
    }
    this.open && (t.key === "ArrowDown" ? (t.preventDefault(), this.highlightIdx = Math.min(e.length - 1, this.highlightIdx + 1)) : t.key === "ArrowUp" ? (t.preventDefault(), this.highlightIdx = Math.max(0, this.highlightIdx - 1)) : t.key === "Enter" && e[this.highlightIdx] ? (t.preventDefault(), this._pick(e[this.highlightIdx].entity_id)) : t.key === "Escape" && (this.open = !1, this.query = ""));
  }
  render() {
    const t = this._getMatches(), e = this.open ? this.query : this.clearOnSelect ? this.query : this.value ? `${Ee(this.hass, this.value)} (${this.value})` : "";
    return l`
      <div class="input-wrap">
        <span class="input-icon">${x("mdi:magnify", 15)}</span>
        <input
          class="input search-input"
          .value=${e}
          placeholder=${this.placeholder}
          ?disabled=${this.disabled}
          @focus=${() => {
      this.disabled || (this.open = !0, this.highlightIdx = 0, requestAnimationFrame(() => {
        this.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }));
    }}
          @input=${(i) => {
      this.query = i.target.value, this.open = !0, this.highlightIdx = 0;
    }}
          @keydown=${(i) => this._onKeyDown(i, t)}
        />
        <span class="chevron">
          ${x(this.open ? "mdi:chevron-up" : "mdi:chevron-down", 15)}
        </span>
      </div>

      ${this.open && !this.disabled ? l`
            <div class="dropdown" role="listbox">
              ${t.length === 0 ? l`<div class="empty">No matching entities found</div>` : t.map(
      (i, s) => l`
                      <button
                        type="button"
                        class="option ${s === this.highlightIdx ? "highlighted" : ""} ${!this.clearOnSelect && i.entity_id === this.value ? "selected" : ""}"
                        @click=${() => {
        this._pick(i.entity_id);
      }}
                      >
                        ${x(us[i.domain] || "mdi:clock-outline", 17)}
                        <span class="opt-text">
                          <span class="opt-name">${i.name}</span>
                          <span class="opt-id">${i.entity_id}</span>
                        </span>
                      </button>
                    `
    )}
            </div>
          ` : ""}
    `;
  }
};
B.styles = [
  G,
  I`
      :host {
        position: relative;
        display: block;
      }
      .input-wrap {
        position: relative;
        display: flex;
        align-items: center;
      }
      .input-icon {
        position: absolute;
        left: 9px;
        color: var(--cs-text-muted);
        pointer-events: none;
        display: flex;
      }
      .search-input {
        padding-left: 30px;
        padding-right: 28px;
      }
      .chevron {
        position: absolute;
        right: 8px;
        color: var(--cs-text-muted);
        pointer-events: none;
        display: flex;
      }
      .dropdown {
        position: absolute;
        top: calc(100% + 4px);
        left: 0;
        right: 0;
        z-index: 45;
        background: var(--cs-card);
        border: 1px solid var(--cs-divider);
        border-radius: 10px;
        box-shadow: 0 10px 26px rgba(15, 23, 42, 0.22);
        max-height: 240px;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        overscroll-behavior: contain;
        padding: 4px;
      }
      .option {
        width: 100%;
        border: none;
        background: transparent;
        color: var(--cs-text);
        text-align: left;
        padding: 10px 12px;
        border-radius: 7px;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 9px;
        font-family: inherit;
        touch-action: manipulation;
      }
      .option:hover,
      .option.highlighted {
        background: var(--cs-surface);
      }
      .option.selected {
        background: color-mix(in srgb, var(--cs-primary) 13%, transparent);
      }
      .opt-text {
        min-width: 0;
        display: flex;
        flex-direction: column;
      }
      .opt-name {
        font-size: 13px;
        font-weight: 500;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .opt-id {
        font-size: 11px;
        color: var(--cs-text-muted);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .empty {
        padding: 10px;
        font-size: 12px;
        color: var(--cs-text-muted);
        text-align: center;
      }
    `
];
q([
  f({ attribute: !1 })
], B.prototype, "hass", 2);
q([
  f({ type: String })
], B.prototype, "value", 2);
q([
  f({ type: String })
], B.prototype, "placeholder", 2);
q([
  f({ type: Boolean })
], B.prototype, "clearOnSelect", 2);
q([
  f({ type: Boolean })
], B.prototype, "disabled", 2);
q([
  m()
], B.prototype, "open", 2);
q([
  m()
], B.prototype, "query", 2);
q([
  m()
], B.prototype, "highlightIdx", 2);
B = q([
  Z("cs-entity-picker")
], B);
var hs = Object.defineProperty, vs = Object.getOwnPropertyDescriptor, j = (t, e, i, s) => {
  for (var a = s > 1 ? void 0 : s ? vs(e, i) : e, o = t.length - 1, n; o >= 0; o--)
    (n = t[o]) && (a = (s ? n(e, i, a) : n(a)) || a);
  return s && a && hs(e, i, a), a;
};
let z = class extends P {
  constructor() {
    super(...arguments), this.actions = [], this.title = "Actions", this.subtitle = "", this.disabled = !1, this.advancedOpen = {}, this.testFeedback = "", this.noPresetNotice = {}, this.noPresetTimers = /* @__PURE__ */ new Map();
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._clearNoPresetNotices();
  }
  _clearNoPresetNotices() {
    for (const t of this.noPresetTimers.values())
      window.clearTimeout(t);
    this.noPresetTimers.clear(), this.noPresetNotice = {};
  }
  _showNoPresetNotice(t) {
    const e = this.noPresetTimers.get(t);
    e !== void 0 && window.clearTimeout(e), this.noPresetNotice = { ...this.noPresetNotice, [t]: !0 };
    const i = window.setTimeout(() => {
      this.noPresetTimers.delete(t);
      const s = { ...this.noPresetNotice };
      delete s[t], this.noPresetNotice = s;
    }, 4e3);
    this.noPresetTimers.set(t, i);
  }
  _emit(t) {
    this.dispatchEvent(
      new CustomEvent("actions-changed", {
        detail: t,
        bubbles: !0,
        composed: !0
      })
    );
  }
  _addEntityAction(t) {
    if (!t) return;
    const e = es(t), i = this.actions.length;
    e.service || (this.advancedOpen = { ...this.advancedOpen, [i]: !0 }), this._emit([...this.actions, e]);
  }
  _addGenericAction() {
    const t = this.actions.length;
    this.advancedOpen = { ...this.advancedOpen, [t]: !0 }, this._emit([
      ...this.actions,
      { service: "", target: {}, data: {} }
    ]);
  }
  _toggleAutofillOpposites(t, e) {
    if (this.advancedOpen = {}, this._clearNoPresetNotices(), e) {
      this._emit([]);
      return;
    }
    this._emit(t);
  }
  _updateAt(t, e) {
    const i = [...this.actions];
    i[t] = e, this._emit(i);
  }
  _removeAt(t) {
    this.advancedOpen = {}, this._clearNoPresetNotices(), this._emit(this.actions.filter((e, i) => i !== t));
  }
  _move(t, e) {
    const i = t + e;
    if (i < 0 || i >= this.actions.length) return;
    this.advancedOpen = {}, this._clearNoPresetNotices();
    const s = [...this.actions], [a] = s.splice(t, 1);
    s.splice(i, 0, a), this._emit(s);
  }
  async _runTest() {
    if (!(!this.api || this.actions.length === 0)) {
      this.testFeedback = "Running actions...";
      try {
        const t = await this.api.testActions(this.actions);
        this.testFeedback = t.success ? "Actions executed successfully." : `Completed with error: ${t.error}`;
      } catch (t) {
        this.testFeedback = `Error: ${J(t)}`;
      }
    }
  }
  _renderSmartControls(t, e) {
    const i = Ve(t), s = Y(i) || t.service.split(".")[0];
    if (!!this.advancedOpen[e] || !t.service)
      return this._renderGenericControls(t, e);
    if (s === "light") {
      const r = t.service === "light.turn_off" ? "off" : t.service === "light.toggle" ? "toggle" : "on", d = t.data.brightness_pct !== void 0 || t.data.brightness !== void 0, p = typeof t.data.brightness_pct == "number" ? t.data.brightness_pct : typeof t.data.brightness == "number" ? Math.round(t.data.brightness / 255 * 100) : 80, u = typeof t.data.color_temp_kelvin == "number" ? t.data.color_temp_kelvin : typeof t.data.kelvin == "number" ? t.data.kelvin : 2700, h = t.data.color_temp_kelvin !== void 0 || t.data.kelvin !== void 0, b = Array.isArray(t.data.rgb_color);
      return l`
        <div class="controls-grid">
          <div class="control-box">
            <label class="field-label">State</label>
            <select
              class="select"
              .value=${r}
              ?disabled=${this.disabled}
              @change=${(y) => {
        const $ = y.target.value;
        $ === "off" ? this._updateAt(e, {
          ...t,
          service: "light.turn_off",
          data: {}
        }) : $ === "toggle" ? this._updateAt(e, {
          ...t,
          service: "light.toggle",
          data: {}
        }) : this._updateAt(e, {
          ...t,
          service: "light.turn_on",
          data: {}
        });
      }}
            >
              <option value="on" ?selected=${r === "on"}>Turn On</option>
              <option value="off" ?selected=${r === "off"}>Turn Off</option>
              <option value="toggle" ?selected=${r === "toggle"}>Toggle</option>
            </select>
          </div>

          ${r === "on" ? l`
                <div class="control-box">
                  <div class="control-box-head">
                    <label class="toggle-label">
                      <input
                        type="checkbox"
                        .checked=${d}
                        ?disabled=${this.disabled}
                        @change=${(y) => {
        const $ = y.target.checked, v = { ...t.data };
        delete v.brightness, $ ? v.brightness_pct = p : delete v.brightness_pct, this._updateAt(e, { ...t, data: v });
      }}
                      />
                      <span>Set Brightness</span>
                    </label>
                    ${d ? l`<span class="range-val">${p}%</span>` : ""}
                  </div>
                  ${d ? l`
                        <div class="range-row">
                          <input
                            type="range"
                            min="1"
                            max="100"
                            .value=${String(p)}
                            ?disabled=${this.disabled}
                            @input=${(y) => {
        const $ = Number(y.target.value), v = {
          ...t.data,
          brightness_pct: $
        };
        delete v.brightness, this._updateAt(e, { ...t, data: v });
      }}
                          />
                        </div>
                      ` : ""}
                </div>

                <div class="control-box">
                  <div class="control-box-head">
                    <label class="toggle-label">
                      <input
                        type="checkbox"
                        .checked=${h}
                        ?disabled=${this.disabled}
                        @change=${(y) => {
        const $ = y.target.checked, v = { ...t.data };
        delete v.kelvin, $ ? (delete v.rgb_color, v.color_temp_kelvin = u) : delete v.color_temp_kelvin, this._updateAt(e, { ...t, data: v });
      }}
                      />
                      <span>Color Temp</span>
                    </label>
                    ${h ? l`<span class="range-val">${u}K</span>` : ""}
                  </div>
                  ${h ? l`
                        <div class="range-row">
                          <input
                            type="range"
                            min="2000"
                            max="6500"
                            step="100"
                            .value=${String(u)}
                            ?disabled=${this.disabled}
                            @input=${(y) => {
        const $ = Number(y.target.value), v = {
          ...t.data,
          color_temp_kelvin: $
        };
        delete v.kelvin, this._updateAt(e, { ...t, data: v });
      }}
                          />
                        </div>
                      ` : ""}
                </div>

                <div class="control-box">
                  <div class="control-box-head">
                    <label class="toggle-label">
                      <input
                        type="checkbox"
                        .checked=${b}
                        ?disabled=${this.disabled}
                        @change=${(y) => {
        const $ = y.target.checked, v = { ...t.data };
        $ ? (delete v.color_temp_kelvin, delete v.kelvin, v.rgb_color = [255, 180, 90]) : delete v.rgb_color, this._updateAt(e, { ...t, data: v });
      }}
                      />
                      <span>RGB Color</span>
                    </label>
                  </div>
                  ${b ? l`
                        <div class="range-row">
                          <input
                            type="color"
                            .value=${St(t.data.rgb_color)}
                            ?disabled=${this.disabled}
                            @input=${(y) => {
        const $ = y.target.value;
        this._updateAt(e, {
          ...t,
          data: { ...t.data, rgb_color: At($) }
        });
      }}
                          />
                        </div>
                      ` : ""}
                </div>
              ` : ""}
        </div>
      `;
    }
    if (s === "cover") {
      const r = typeof t.data.position == "number" ? t.data.position : 100, d = [
        "cover.open_cover",
        "cover.close_cover",
        "cover.set_cover_position"
      ].includes(t.service) ? t.service : "cover.open_cover";
      return l`
        <div class="controls-grid">
          <div class="control-box">
            <label class="field-label">Cover Action</label>
            <select
              class="select"
              .value=${d}
              ?disabled=${this.disabled}
              @change=${(p) => {
        const u = p.target.value;
        this._updateAt(e, {
          ...t,
          service: u,
          data: u === "cover.set_cover_position" ? { position: r } : {}
        });
      }}
            >
              <option value="cover.open_cover" ?selected=${d === "cover.open_cover"}>Open</option>
              <option value="cover.close_cover" ?selected=${d === "cover.close_cover"}>Close</option>
              <option value="cover.set_cover_position" ?selected=${d === "cover.set_cover_position"}>Set Position %</option>
            </select>
          </div>
          ${d === "cover.set_cover_position" ? l`
                <div class="control-box">
                  <div class="control-box-head">
                    <label class="field-label" style="margin:0;">Position</label>
                    <span class="range-val">${r}%</span>
                  </div>
                  <div class="range-row">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      .value=${String(r)}
                      ?disabled=${this.disabled}
                      @input=${(p) => this._updateAt(e, {
        ...t,
        data: { position: Number(p.target.value) }
      })}
                    />
                  </div>
                </div>
              ` : ""}
        </div>
      `;
    }
    if (s === "climate") {
      const r = t.data.hvac_mode ? String(t.data.hvac_mode) : t.service === "climate.turn_off" ? "off" : "heat", d = kt(i, this.hass), p = typeof t.data.preset_mode == "string" ? t.data.preset_mode : "", u = t.service === "climate.set_preset_mode" && !!p, h = !u && t.service === "climate.set_temperature" && typeof t.data.temperature == "number", b = typeof t.data.temperature == "number" ? t.data.temperature : 21, y = p && !d.includes(p) ? [p, ...d] : d, $ = y.find((g) => g.toLowerCase() !== "none") || y[0] || "", v = p || $;
      return l`
        <div class="controls-grid">
          <div class="control-box">
            <label class="field-label">HVAC Mode</label>
            <select
              class="select"
              .value=${r}
              ?disabled=${this.disabled}
              @change=${(g) => {
        const C = g.target.value, w = {
          ...t.data,
          hvac_mode: C
        };
        C === "off" ? (delete w.temperature, delete w.preset_mode, this._updateAt(e, {
          ...t,
          service: "climate.set_hvac_mode",
          data: w
        })) : u ? (delete w.temperature, w.preset_mode = v, this._updateAt(e, {
          ...t,
          service: "climate.set_preset_mode",
          data: w
        })) : r === "off" || h ? (delete w.preset_mode, w.temperature = b, this._updateAt(e, {
          ...t,
          service: "climate.set_temperature",
          data: w
        })) : (delete w.temperature, delete w.preset_mode, this._updateAt(e, {
          ...t,
          service: "climate.set_hvac_mode",
          data: w
        }));
      }}
            >
              <option value="heat" ?selected=${r === "heat"}>Heat</option>
              <option value="cool" ?selected=${r === "cool"}>Cool</option>
              <option value="heat_cool" ?selected=${r === "heat_cool"}>Auto / Heat-Cool</option>
              <option value="off" ?selected=${r === "off"}>Off</option>
            </select>
          </div>
          <div class="control-box">
            <div class="control-box-head">
              <label class="toggle-label">
                <input
                  type="checkbox"
                  .checked=${h}
                  ?disabled=${this.disabled}
                  @change=${(g) => {
        const C = g.target.checked, w = {
          ...t.data,
          hvac_mode: r
        };
        delete w.preset_mode, C ? (w.temperature = b, this._updateAt(e, {
          ...t,
          service: "climate.set_temperature",
          data: w
        })) : (delete w.temperature, this._updateAt(e, {
          ...t,
          service: "climate.set_hvac_mode",
          data: w
        }));
      }}
                />
                <span>Set Temperature</span>
              </label>
            </div>
            ${h ? l`
                  <input
                    class="input"
                    type="number"
                    step="0.5"
                    .value=${String(b)}
                    ?disabled=${this.disabled}
                    @change=${(g) => this._updateAt(e, {
        ...t,
        service: "climate.set_temperature",
        data: {
          ...t.data,
          hvac_mode: r,
          temperature: Number(g.target.value)
        }
      })}
                  />
                ` : ""}
          </div>
          <div class="control-box">
            <div class="control-box-head">
              <label class="toggle-label">
                <input
                  type="checkbox"
                  .checked=${u}
                  ?disabled=${this.disabled}
                  @change=${(g) => {
        const C = g.target, w = C.checked;
        if (w && y.length === 0) {
          C.checked = !1, this._showNoPresetNotice(e);
          return;
        }
        const _ = {
          ...t.data,
          hvac_mode: r
        };
        delete _.temperature, w ? (_.preset_mode = v, this._updateAt(e, {
          ...t,
          service: "climate.set_preset_mode",
          data: _
        })) : (delete _.preset_mode, this._updateAt(e, {
          ...t,
          service: "climate.set_hvac_mode",
          data: _
        }));
      }}
                />
                <span>Set Preset</span>
              </label>
            </div>
            ${this.noPresetNotice[e] ? l`
                  <div class="preset-notice" role="status">
                    ${x("mdi:alert-circle-outline", 14)}
                    <span>This thermostat has no available presets.</span>
                  </div>
                ` : ""}
            ${u && y.length > 0 ? l`
                  <select
                    class="select"
                    .value=${v}
                    ?disabled=${this.disabled}
                    @change=${(g) => {
        const C = g.target.value, w = {
          ...t.data,
          hvac_mode: r,
          preset_mode: C
        };
        delete w.temperature, this._updateAt(e, {
          ...t,
          service: "climate.set_preset_mode",
          data: w
        });
      }}
                  >
                    ${y.map(
        (g) => l`
                        <option value=${g} ?selected=${v === g}>
                          ${He(g)}
                        </option>
                      `
      )}
                  </select>
                ` : ""}
          </div>
        </div>
      `;
    }
    if (s === "fan") {
      const r = ["fan.turn_on", "fan.turn_off", "fan.set_percentage"].includes(
        t.service
      ) ? t.service : "fan.turn_on", d = typeof t.data.percentage == "number" ? t.data.percentage : 50;
      return l`
        <div class="controls-grid">
          <div class="control-box">
            <label class="field-label">Fan Action</label>
            <select
              class="select"
              .value=${r}
              ?disabled=${this.disabled}
              @change=${(p) => {
        const u = p.target.value;
        this._updateAt(e, {
          ...t,
          service: u,
          data: u === "fan.set_percentage" ? { percentage: d } : {}
        });
      }}
            >
              <option value="fan.turn_on" ?selected=${r === "fan.turn_on"}>Turn On</option>
              <option value="fan.turn_off" ?selected=${r === "fan.turn_off"}>Turn Off</option>
              <option value="fan.set_percentage" ?selected=${r === "fan.set_percentage"}>Set Speed %</option>
            </select>
          </div>
          ${r === "fan.set_percentage" ? l`
                <div class="control-box">
                  <div class="control-box-head">
                    <label class="field-label" style="margin:0;">Speed</label>
                    <span class="range-val">${d}%</span>
                  </div>
                  <div class="range-row">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      .value=${String(d)}
                      ?disabled=${this.disabled}
                      @input=${(p) => this._updateAt(e, {
        ...t,
        data: { percentage: Number(p.target.value) }
      })}
                    />
                  </div>
                </div>
              ` : ""}
        </div>
      `;
    }
    if (s === "media_player") {
      const r = [
        "media_player.turn_on",
        "media_player.turn_off",
        "media_player.media_play",
        "media_player.media_pause",
        "media_player.volume_set"
      ].includes(t.service) ? t.service : "media_player.turn_on", d = Math.round(Number(t.data.volume_level ?? 0.4) * 100);
      return l`
        <div class="controls-grid">
          <div class="control-box">
            <label class="field-label">Media Action</label>
            <select
              class="select"
              .value=${r}
              ?disabled=${this.disabled}
              @change=${(p) => {
        const u = p.target.value;
        this._updateAt(e, {
          ...t,
          service: u,
          data: u === "media_player.volume_set" ? { volume_level: 0.4 } : {}
        });
      }}
            >
              <option value="media_player.turn_on" ?selected=${r === "media_player.turn_on"}>Turn On</option>
              <option value="media_player.turn_off" ?selected=${r === "media_player.turn_off"}>Turn Off</option>
              <option value="media_player.media_play" ?selected=${r === "media_player.media_play"}>Play</option>
              <option value="media_player.media_pause" ?selected=${r === "media_player.media_pause"}>Pause</option>
              <option value="media_player.volume_set" ?selected=${r === "media_player.volume_set"}>Set Volume</option>
            </select>
          </div>
          ${r === "media_player.volume_set" ? l`
                <div class="control-box">
                  <div class="control-box-head">
                    <label class="field-label" style="margin:0;">Volume</label>
                    <span class="range-val">${d}%</span>
                  </div>
                  <div class="range-row">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      .value=${String(d)}
                      ?disabled=${this.disabled}
                      @input=${(p) => this._updateAt(e, {
        ...t,
        data: {
          volume_level: Number(p.target.value) / 100
        }
      })}
                    />
                  </div>
                </div>
              ` : ""}
        </div>
      `;
    }
    if (s === "lock") {
      const r = t.service === "lock.unlock" ? "lock.unlock" : "lock.lock";
      return l`
        <div class="controls-grid">
          <div class="control-box">
            <label class="field-label">Lock Action</label>
            <select
              class="select"
              .value=${r}
              ?disabled=${this.disabled}
              @change=${(d) => this._updateAt(e, {
        ...t,
        service: d.target.value
      })}
            >
              <option value="lock.lock" ?selected=${r === "lock.lock"}>Lock</option>
              <option value="lock.unlock" ?selected=${r === "lock.unlock"}>Unlock</option>
            </select>
          </div>
        </div>
      `;
    }
    if (s === "scene" || s === "script") {
      const r = `${s}.turn_on`;
      return l`
        <div class="controls-grid">
          <div class="control-box">
            <label class="field-label">Action</label>
            <select
              class="select"
              .value=${r}
              ?disabled=${this.disabled}
              @change=${(d) => this._updateAt(e, {
        ...t,
        service: d.target.value
      })}
            >
              <option value=${r} selected>
                ${s === "scene" ? "Activate Scene" : "Run Script"}
              </option>
            </select>
          </div>
        </div>
      `;
    }
    const o = s || "homeassistant", n = [
      { value: `${o}.turn_on`, label: "Turn On" },
      { value: `${o}.turn_off`, label: "Turn Off" },
      { value: `${o}.toggle`, label: "Toggle" }
    ];
    return n.some((r) => r.value === t.service) ? l`
      <div class="controls-grid">
        <div class="control-box">
          <label class="field-label">Action</label>
          <select
            class="select"
            .value=${t.service}
            ?disabled=${this.disabled}
            @change=${(r) => this._updateAt(e, {
      ...t,
      service: r.target.value
    })}
          >
            ${n.map(
      (r) => l`<option value=${r.value} ?selected=${t.service === r.value}>
                  ${r.label}
                </option>`
    )}
          </select>
        </div>
      </div>
    ` : this._renderGenericControls(t, e);
  }
  _renderGenericControls(t, e) {
    return l`
      <div class="controls-grid">
        <div>
          <label class="field-label">Service (domain.service)</label>
          <input
            class="input"
            placeholder="e.g. notify.mobile_app"
            .value=${t.service}
            ?disabled=${this.disabled}
            @change=${(i) => this._updateAt(e, {
      ...t,
      service: i.target.value.trim()
    })}
          />
        </div>
        <div>
          <label class="field-label">Target Entity ID</label>
          <input
            class="input"
            placeholder="optional entity_id"
            .value=${Ve(t)}
            ?disabled=${this.disabled}
            @change=${(i) => {
      const s = i.target.value.trim();
      this._updateAt(e, {
        ...t,
        target: s ? { entity_id: s } : {}
      });
    }}
          />
        </div>
      </div>
      <div style="margin-top:8px;">
        <label class="field-label">Service Data (JSON)</label>
        <textarea
          class="textarea"
          rows="2"
          .value=${JSON.stringify(t.data || {})}
          ?disabled=${this.disabled}
          @change=${(i) => {
      try {
        const s = JSON.parse(i.target.value || "{}");
        this._updateAt(e, { ...t, data: s });
      } catch {
      }
    }}
        ></textarea>
      </div>
    `;
  }
  render() {
    const e = !this.disabled && Array.isArray(this.oppositeSourceActions) && this.oppositeSourceActions.length > 0 ? ts(this.oppositeSourceActions).actions : [], i = e.length > 0 && ss(this.actions, e);
    return l`
      <div class="section">
        <div class="header">
          <div class="header-title-wrap">
            <div class="header-title-row">
              <span class="header-title">${this.title}</span>
              <span class="count-badge">${this.actions.length}</span>
            </div>
            ${this.subtitle ? l`<span class="header-subtitle">${this.subtitle}</span>` : ""}
          </div>
          <div class="header-actions">
            ${e.length > 0 && !this.disabled ? l`
                  <button
                    type="button"
                    class="btn btn-sm ${i ? "btn-autofill-active" : ""}"
                    aria-pressed=${i ? "true" : "false"}
                    title=${i ? "Clear auto-filled opposite actions" : "Fill with the opposite of Start Actions"}
                    @click=${() => this._toggleAutofillOpposites(e, i)}
                  >
                    ${x("mdi:auto-fix", 14)} Auto-fill Opposites
                  </button>
                ` : ""}
            ${this.actions.length > 0 && this.api && !this.disabled ? l`
                  <button type="button" class="btn btn-sm" @click=${this._runTest}>
                    ${x("mdi:play", 14)} Test Now
                  </button>
                ` : ""}
          </div>
        </div>

        ${this.actions.map(
      (s, a) => l`
            <div class="action-item">
              <div class="action-top">
                <strong style="font-size:13px;">${Je(s, this.hass)}</strong>
                <div style="display:flex; gap:4px;">
                  <button
                    type="button"
                    class="btn btn-sm"
                    @click=${() => this.advancedOpen = {
        ...this.advancedOpen,
        [a]: !this.advancedOpen[a]
      }}
                  >
                    ${this.advancedOpen[a] ? "Smart UI" : "Raw"}
                  </button>
                  <button
                    type="button"
                    class="btn btn-icon btn-sm"
                    title="Move up"
                    ?disabled=${this.disabled || a === 0}
                    @click=${() => this._move(a, -1)}
                  >
                    ${x("mdi:chevron-up", 14)}
                  </button>
                  <button
                    type="button"
                    class="btn btn-icon btn-sm"
                    title="Move down"
                    ?disabled=${this.disabled || a === this.actions.length - 1}
                    @click=${() => this._move(a, 1)}
                  >
                    ${x("mdi:chevron-down", 14)}
                  </button>
                  <button
                    type="button"
                    class="btn btn-icon btn-sm btn-danger"
                    title="Remove action"
                    ?disabled=${this.disabled}
                    @click=${() => this._removeAt(a)}
                  >
                    ${x("mdi:delete", 14)}
                  </button>
                </div>
              </div>
              ${this._renderSmartControls(s, a)}
            </div>
          `
    )}

        ${this.disabled ? "" : l`
              <div class="add-bar">
                <cs-entity-picker
                  .hass=${this.hass}
                  .clearOnSelect=${!0}
                  placeholder="Search entity by name or ID to add..."
                  @entity-selected=${(s) => this._addEntityAction(s.detail)}
                ></cs-entity-picker>

                <button
                  type="button"
                  class="btn btn-sm"
                  @click=${this._addGenericAction}
                >
                  + Any Service
                </button>
              </div>
            `}
        ${this.testFeedback ? l`<div class="feedback">${this.testFeedback}</div>` : ""}
      </div>
    `;
  }
};
z.styles = [
  G,
  I`
      .section {
        border: 1px solid var(--cs-divider);
        border-radius: 10px;
        padding: 10px 12px;
        background: var(--cs-bg);
      }
      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        margin-bottom: 8px;
      }
      .header-title-wrap {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .header-title-row {
        display: flex;
        align-items: center;
        gap: 7px;
      }
      .header-title {
        font-size: 13px;
        font-weight: 600;
      }
      .count-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 20px;
        height: 20px;
        padding: 0 6px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 600;
        background: var(--cs-surface);
        color: var(--cs-text-muted);
        border: 1px solid var(--cs-divider);
      }
      .header-subtitle {
        font-size: 11px;
        color: var(--cs-text-muted);
      }
      .header-actions {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .action-item {
        background: var(--cs-card);
        border: 1px solid var(--cs-divider);
        border-radius: 10px;
        padding: 10px;
        margin-bottom: 8px;
      }
      .action-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        margin-bottom: 8px;
      }
      .controls-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: 10px;
        align-items: start;
      }
      .control-box {
        background: var(--cs-bg);
        border: 1px solid var(--cs-divider);
        border-radius: 8px;
        padding: 8px 10px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .control-box-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .add-bar {
        display: grid;
        grid-template-columns: 1fr auto;
        gap: 8px;
        margin-top: 6px;
        align-items: center;
      }
      .range-row {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .range-row input[type="range"] {
        width: 100%;
      }
      .range-val {
        font-size: 12px;
        font-weight: 600;
        color: var(--cs-primary);
        background: color-mix(in srgb, var(--cs-primary) 12%, transparent);
        padding: 2px 7px;
        border-radius: 999px;
      }
      .toggle-label {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        font-weight: 600;
        color: var(--cs-text-muted);
        cursor: pointer;
      }
      .preset-notice {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 6px 8px;
        border-radius: 6px;
        background: color-mix(in srgb, var(--cs-warning) 16%, transparent);
        border: 1px solid color-mix(in srgb, var(--cs-warning) 42%, transparent);
        color: var(--cs-warning);
        font-size: 11px;
        line-height: 1.35;
      }
      .feedback {
        font-size: 12px;
        margin-top: 6px;
        color: var(--cs-text-muted);
      }
      .btn-autofill-active {
        background: var(--cs-primary);
        color: #ffffff;
        border-color: var(--cs-primary);
        box-shadow: 0 0 0 2px color-mix(in srgb, var(--cs-primary) 28%, transparent);
      }
      .btn-autofill-active:hover:not(:disabled) {
        background: var(--cs-primary);
        filter: brightness(1.08);
      }
      @media (max-width: 520px) {
        .add-bar,
        .controls-grid {
          grid-template-columns: 1fr;
        }
      }
    `
];
j([
  f({ type: Array })
], z.prototype, "actions", 2);
j([
  f({ type: String })
], z.prototype, "title", 2);
j([
  f({ type: String })
], z.prototype, "subtitle", 2);
j([
  f({ attribute: !1 })
], z.prototype, "hass", 2);
j([
  f({ attribute: !1 })
], z.prototype, "api", 2);
j([
  f({ type: Boolean })
], z.prototype, "disabled", 2);
j([
  f({ type: Array })
], z.prototype, "oppositeSourceActions", 2);
j([
  m()
], z.prototype, "advancedOpen", 2);
j([
  m()
], z.prototype, "testFeedback", 2);
j([
  m()
], z.prototype, "noPresetNotice", 2);
z = j([
  Z("cs-action-builder")
], z);
var bs = Object.defineProperty, ms = Object.getOwnPropertyDescriptor, ge = (t, e, i, s) => {
  for (var a = s > 1 ? void 0 : s ? ms(e, i) : e, o = t.length - 1, n; o >= 0; o--)
    (n = t[o]) && (a = (s ? n(e, i, a) : n(a)) || a);
  return s && a && bs(e, i, a), a;
};
const gs = { area: {} };
let bt = !1;
function We() {
  return typeof customElements > "u" ? "fallback" : customElements.get("ha-area-picker") ? "ha-area-picker" : customElements.get("ha-selector") ? "ha-selector" : "fallback";
}
async function fs() {
  var t, e, i;
  if (!(bt || We() !== "fallback")) {
    bt = !0;
    try {
      const s = window;
      if (typeof s.loadCardHelpers != "function") return;
      const a = await s.loadCardHelpers(), o = await ((t = a == null ? void 0 : a.createCardElement) == null ? void 0 : t.call(a, { type: "area", area: "" }));
      await ((i = (e = o == null ? void 0 : o.constructor) == null ? void 0 : e.getConfigElement) == null ? void 0 : i.call(e));
    } catch {
    }
  }
}
let te = class extends P {
  constructor() {
    super(...arguments), this.value = "", this.areas = [], this.disabled = !1, this.nativeMode = We();
  }
  connectedCallback() {
    super.connectedCallback();
    const t = We();
    t !== this.nativeMode && (this.nativeMode = t), typeof customElements < "u" && typeof customElements.whenDefined == "function" && (this.nativeMode !== "ha-area-picker" && customElements.whenDefined("ha-area-picker").then(() => {
      this.nativeMode = "ha-area-picker";
    }), this.nativeMode === "fallback" && (customElements.whenDefined("ha-selector").then(() => {
      this.nativeMode === "fallback" && (this.nativeMode = "ha-selector");
    }), fs()));
  }
  _emit(t) {
    this.dispatchEvent(
      new CustomEvent("value-changed", {
        detail: t || null,
        bubbles: !0,
        composed: !0
      })
    );
  }
  render() {
    var i;
    if (this.nativeMode === "ha-area-picker")
      return l`
        <ha-area-picker
          .hass=${this.hass}
          .value=${this.value || ""}
          .disabled=${this.disabled}
          @value-changed=${(s) => {
        var a;
        s.stopPropagation(), this._emit(((a = s.detail) == null ? void 0 : a.value) || null);
      }}
        ></ha-area-picker>
      `;
    if (this.nativeMode === "ha-selector")
      return l`
        <ha-selector
          .hass=${this.hass}
          .selector=${gs}
          .value=${this.value || void 0}
          .disabled=${this.disabled}
          .required=${!1}
          @value-changed=${(s) => {
        var a;
        s.stopPropagation(), this._emit(((a = s.detail) == null ? void 0 : a.value) || null);
      }}
        ></ha-selector>
      `;
    const t = this.areas.length ? this.areas : Object.values(((i = this.hass) == null ? void 0 : i.areas) || {}).sort(
      (s, a) => s.name.localeCompare(a.name)
    ), e = this.value || "";
    return l`
      <select
        class="select"
        .value=${e}
        ?disabled=${this.disabled}
        @change=${(s) => this._emit(s.target.value || null)}
      >
        <option value="" ?selected=${e === ""}>None</option>
        ${t.map(
      (s) => l`<option value=${s.area_id} ?selected=${e === s.area_id}>
              ${s.name}
            </option>`
    )}
      </select>
    `;
  }
};
te.styles = [
  G,
  I`
      :host {
        display: block;
      }
      ha-area-picker,
      ha-selector {
        display: block;
        width: 100%;
      }
    `
];
ge([
  f({ attribute: !1 })
], te.prototype, "hass", 2);
ge([
  f({ type: String })
], te.prototype, "value", 2);
ge([
  f({ type: Array })
], te.prototype, "areas", 2);
ge([
  f({ type: Boolean })
], te.prototype, "disabled", 2);
ge([
  m()
], te.prototype, "nativeMode", 2);
te = ge([
  Z("cs-area-picker")
], te);
const ys = /* @__PURE__ */ new Set([
  "light",
  "switch",
  "input_boolean",
  "binary_sensor",
  "automation",
  "script",
  "humidifier",
  "siren",
  "remote",
  "fan"
]);
function we(t, e) {
  var s, a, o, n;
  const i = Y(t || void 0);
  if (!i) return null;
  if (ys.has(i))
    return [
      { value: "on", label: "On" },
      { value: "off", label: "Off" }
    ];
  if (i === "cover")
    return [
      { value: "open", label: "Open" },
      { value: "closed", label: "Closed" },
      { value: "opening", label: "Opening" },
      { value: "closing", label: "Closing" }
    ];
  if (i === "climate")
    return [
      { value: "heat", label: "Heat" },
      { value: "cool", label: "Cool" },
      { value: "heat_cool", label: "Auto / Heat-Cool" },
      { value: "auto", label: "Auto" },
      { value: "dry", label: "Dry" },
      { value: "fan_only", label: "Fan Only" },
      { value: "off", label: "Off" }
    ];
  if (i === "media_player")
    return [
      { value: "playing", label: "Playing" },
      { value: "paused", label: "Paused" },
      { value: "idle", label: "Idle" },
      { value: "on", label: "On" },
      { value: "off", label: "Off" },
      { value: "standby", label: "Standby" }
    ];
  if (i === "lock")
    return [
      { value: "locked", label: "Locked" },
      { value: "unlocked", label: "Unlocked" }
    ];
  if (i === "person" || i === "device_tracker") {
    const c = [
      { value: "home", label: "Home" },
      { value: "not_home", label: "Away (not_home)" }
    ], r = /* @__PURE__ */ new Set(["home", "not_home"]);
    for (const [d, p] of Object.entries((e == null ? void 0 : e.states) || {})) {
      if (!d.startsWith("zone.")) continue;
      const u = d.slice(5), h = typeof ((s = p.attributes) == null ? void 0 : s.friendly_name) == "string" && p.attributes.friendly_name.trim() ? p.attributes.friendly_name.trim() : u, b = h.toLowerCase() === "home" ? "home" : h;
      r.has(b.toLowerCase()) || (r.add(b.toLowerCase()), c.push({ value: b, label: h }));
    }
    return c;
  }
  if (i === "vacuum")
    return [
      { value: "cleaning", label: "Cleaning" },
      { value: "docked", label: "Docked" },
      { value: "paused", label: "Paused" },
      { value: "idle", label: "Idle" },
      { value: "returning", label: "Returning" }
    ];
  if (i === "alarm_control_panel")
    return [
      { value: "disarmed", label: "Disarmed" },
      { value: "armed_home", label: "Armed Home" },
      { value: "armed_away", label: "Armed Away" },
      { value: "armed_night", label: "Armed Night" },
      { value: "triggered", label: "Triggered" }
    ];
  if (i === "sun")
    return [
      { value: "above_horizon", label: "Above Horizon (Day)" },
      { value: "below_horizon", label: "Below Horizon (Night)" }
    ];
  if (i === "select" || i === "input_select") {
    const c = t ? (n = (o = (a = e == null ? void 0 : e.states) == null ? void 0 : a[t]) == null ? void 0 : o.attributes) == null ? void 0 : n.options : void 0;
    if (Array.isArray(c) && c.length > 0) {
      const r = c.filter((d) => typeof d == "string");
      if (r.length > 0)
        return r.map((d) => ({ value: d, label: d }));
    }
    return null;
  }
  return null;
}
function je(t, e) {
  var a, o;
  const i = we(t, e);
  if (i && i.length > 0)
    return i[0].value;
  const s = t ? (o = (a = e == null ? void 0 : e.states) == null ? void 0 : a[t]) == null ? void 0 : o.state : void 0;
  return s && s !== "unavailable" && s !== "unknown" ? s : "on";
}
function _s(t) {
  if (!t) return [];
  const e = [];
  return typeof t.brightness_pct == "number" && e.push(`${t.brightness_pct}%`), typeof t.color_temp_kelvin == "number" ? e.push(`${t.color_temp_kelvin}K`) : typeof t.kelvin == "number" && e.push(`${t.kelvin}K`), Array.isArray(t.rgb_color) && e.push(`RGB(${t.rgb_color.join(",")})`), typeof t.current_position == "number" ? e.push(`${t.current_position}%`) : typeof t.position == "number" && e.push(`${t.position}%`), typeof t.temperature == "number" && e.push(`${t.temperature}°`), typeof t.preset_mode == "string" && t.preset_mode && e.push(He(t.preset_mode)), typeof t.percentage == "number" && e.push(`${t.percentage}%`), typeof t.volume_level == "number" && e.push(`Vol ${Math.round(t.volume_level * 100)}%`), e;
}
function $s(t, e) {
  if (t.type === "sun")
    return t.sun_state === "above_horizon" ? "Sun · Above Horizon" : "Sun · Below Horizon";
  const i = t.entity_id ? Ee(e, t.entity_id) : "Select entity";
  if (t.type === "zone") {
    const a = t.zone || "home", o = a.startsWith("zone.") ? Ee(e, a) : a;
    return `${i} · In ${o}`;
  }
  if (t.type === "numeric_state") {
    const a = [];
    return t.above !== null && t.above !== void 0 && a.push(`> ${t.above}`), t.below !== null && t.below !== void 0 && a.push(`< ${t.below}`), a.length ? `${i} · ${a.join(" & ")}` : `${i} · Numeric`;
  }
  const s = [];
  if (t.state) {
    const a = we(t.entity_id, e), o = a == null ? void 0 : a.find((c) => c.value === t.state), n = o ? o.label : t.state;
    s.push(t.attribute ? `${t.attribute}=${n}` : n);
  }
  return t.not_state && s.push(`≠ ${t.not_state}`), s.push(..._s(t.attributes)), s.length ? `${i} · ${s.join(" · ")}` : `${i} · Any state`;
}
var xs = Object.defineProperty, ws = Object.getOwnPropertyDescriptor, R = (t, e, i, s) => {
  for (var a = s > 1 ? void 0 : s ? ws(e, i) : e, o = t.length - 1, n; o >= 0; o--)
    (n = t[o]) && (a = (s ? n(e, i, a) : n(a)) || a);
  return s && a && xs(e, i, a), a;
};
let T = class extends P {
  constructor() {
    super(...arguments), this.conditions = [], this.mode = "all", this.affectsBinarySensor = !1, this.title = "Conditions", this.subtitle = "", this.showBinarySensorOption = !0, this.collapsible = !1, this.disabled = !1, this.rawOpen = {}, this.noPresetNotice = {}, this.noPresetTimers = /* @__PURE__ */ new Map();
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._clearNoPresetNotices();
  }
  _clearNoPresetNotices() {
    for (const t of this.noPresetTimers.values())
      window.clearTimeout(t);
    this.noPresetTimers.clear(), this.noPresetNotice = {};
  }
  _showNoPresetNotice(t) {
    const e = this.noPresetTimers.get(t);
    e !== void 0 && window.clearTimeout(e), this.noPresetNotice = { ...this.noPresetNotice, [t]: !0 };
    const i = window.setTimeout(() => {
      this.noPresetTimers.delete(t);
      const s = { ...this.noPresetNotice };
      delete s[t], this.noPresetNotice = s;
    }, 4e3);
    this.noPresetTimers.set(t, i);
  }
  _emit(t, e = this.mode, i = this.affectsBinarySensor) {
    this.dispatchEvent(
      new CustomEvent("conditions-changed", {
        detail: { conditions: t, mode: e, affectsBinarySensor: i },
        bubbles: !0,
        composed: !0
      })
    );
  }
  _addCondition() {
    var i;
    const t = Object.keys(((i = this.hass) == null ? void 0 : i.states) || {}).sort(), e = t.find((s) => we(s, this.hass) !== null) || t[0] || "person.alex";
    this._emit([
      ...this.conditions,
      {
        type: "state",
        entity_id: e,
        state: je(e, this.hass),
        not_state: null,
        attribute: null,
        attributes: {},
        above: null,
        below: null,
        zone: null,
        sun_state: null
      }
    ]);
  }
  _update(t, e) {
    const i = this.conditions.map((s, a) => a === t ? { ...s, ...e } : s);
    this._emit(i);
  }
  _remove(t) {
    this.rawOpen = {}, this._clearNoPresetNotices(), this._emit(this.conditions.filter((e, i) => i !== t));
  }
  _renderAttributeControls(t, e) {
    const i = Y(t.entity_id || void 0), s = t.attributes || {}, a = t.state || "";
    if (i === "light" && a === "on") {
      const o = typeof s.brightness_pct == "number", n = o ? Number(s.brightness_pct) : 80, c = typeof s.color_temp_kelvin == "number" || typeof s.kelvin == "number", r = typeof s.color_temp_kelvin == "number" ? s.color_temp_kelvin : typeof s.kelvin == "number" ? s.kelvin : 2700, d = Array.isArray(s.rgb_color);
      return l`
        <div class="control-box">
          <div class="control-box-head">
            <label class="toggle-label">
              <input
                type="checkbox"
                .checked=${o}
                ?disabled=${this.disabled}
                @change=${(p) => {
        const u = p.target.checked, h = { ...s };
        u ? h.brightness_pct = n : delete h.brightness_pct, this._update(e, { attributes: h });
      }}
              />
              <span>Brightness</span>
            </label>
            ${o ? l`<span class="range-val">${n}%</span>` : ""}
          </div>
          ${o ? l`
                <div class="range-row">
                  <input
                    type="range"
                    min="1"
                    max="100"
                    .value=${String(n)}
                    ?disabled=${this.disabled}
                    @input=${(p) => this._update(e, {
        attributes: {
          ...s,
          brightness_pct: Number(p.target.value)
        }
      })}
                  />
                </div>
              ` : ""}
        </div>

        <div class="control-box">
          <div class="control-box-head">
            <label class="toggle-label">
              <input
                type="checkbox"
                .checked=${c}
                ?disabled=${this.disabled}
                @change=${(p) => {
        const u = p.target.checked, h = { ...s };
        delete h.kelvin, u ? (delete h.rgb_color, h.color_temp_kelvin = r) : delete h.color_temp_kelvin, this._update(e, { attributes: h });
      }}
              />
              <span>Color Temp</span>
            </label>
            ${c ? l`<span class="range-val">${r}K</span>` : ""}
          </div>
          ${c ? l`
                <div class="range-row">
                  <input
                    type="range"
                    min="2000"
                    max="6500"
                    step="100"
                    .value=${String(r)}
                    ?disabled=${this.disabled}
                    @input=${(p) => {
        const u = {
          ...s,
          color_temp_kelvin: Number(p.target.value)
        };
        delete u.kelvin, this._update(e, { attributes: u });
      }}
                  />
                </div>
              ` : ""}
        </div>

        <div class="control-box">
          <div class="control-box-head">
            <label class="toggle-label">
              <input
                type="checkbox"
                .checked=${d}
                ?disabled=${this.disabled}
                @change=${(p) => {
        const u = p.target.checked, h = { ...s };
        u ? (delete h.color_temp_kelvin, delete h.kelvin, h.rgb_color = [255, 180, 90]) : delete h.rgb_color, this._update(e, { attributes: h });
      }}
              />
              <span>RGB Color</span>
            </label>
          </div>
          ${d ? l`
                <div class="range-row">
                  <input
                    type="color"
                    .value=${St(s.rgb_color)}
                    ?disabled=${this.disabled}
                    @input=${(p) => this._update(e, {
        attributes: {
          ...s,
          rgb_color: At(p.target.value)
        }
      })}
                  />
                </div>
              ` : ""}
        </div>
      `;
    }
    if (i === "cover" && a === "open") {
      const o = typeof s.current_position == "number" || typeof s.position == "number", n = typeof s.current_position == "number" ? s.current_position : typeof s.position == "number" ? s.position : 100;
      return l`
        <div class="control-box">
          <div class="control-box-head">
            <label class="toggle-label">
              <input
                type="checkbox"
                .checked=${o}
                ?disabled=${this.disabled}
                @change=${(c) => {
        const r = c.target.checked, d = { ...s };
        delete d.position, r ? d.current_position = n : delete d.current_position, this._update(e, { attributes: d });
      }}
              />
              <span>Position</span>
            </label>
            ${o ? l`<span class="range-val">${n}%</span>` : ""}
          </div>
          ${o ? l`
                <div class="range-row">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    .value=${String(n)}
                    ?disabled=${this.disabled}
                    @input=${(c) => {
        const r = {
          ...s,
          current_position: Number(c.target.value)
        };
        delete r.position, this._update(e, { attributes: r });
      }}
                  />
                </div>
              ` : ""}
        </div>
      `;
    }
    if (i === "climate") {
      const o = typeof s.temperature == "number", n = o ? Number(s.temperature) : 21, c = kt(t.entity_id, this.hass), r = typeof s.preset_mode == "string" ? s.preset_mode : "", d = !!r, p = r && !c.includes(r) ? [r, ...c] : c, u = p.find((b) => b.toLowerCase() !== "none") || p[0] || "", h = r || u;
      return l`
        ${a !== "off" ? l`
              <div class="control-box">
                <div class="control-box-head">
                  <label class="toggle-label">
                    <input
                      type="checkbox"
                      .checked=${o}
                      ?disabled=${this.disabled}
                      @change=${(b) => {
        const y = b.target.checked, $ = { ...s };
        y ? $.temperature = n : delete $.temperature, this._update(e, { attributes: $ });
      }}
                    />
                    <span>Target Temp</span>
                  </label>
                </div>
                ${o ? l`
                      <input
                        class="input"
                        type="number"
                        step="0.5"
                        .value=${String(n)}
                        ?disabled=${this.disabled}
                        @change=${(b) => this._update(e, {
        attributes: {
          ...s,
          temperature: Number(b.target.value)
        }
      })}
                      />
                    ` : ""}
              </div>
            ` : ""}
        <div class="control-box">
          <div class="control-box-head">
            <label class="toggle-label">
              <input
                type="checkbox"
                .checked=${d}
                ?disabled=${this.disabled}
                @change=${(b) => {
        const y = b.target, $ = y.checked;
        if ($ && p.length === 0) {
          y.checked = !1, this._showNoPresetNotice(e);
          return;
        }
        const v = { ...s };
        $ ? v.preset_mode = h : delete v.preset_mode, this._update(e, { attributes: v });
      }}
              />
              <span>Preset</span>
            </label>
          </div>
          ${this.noPresetNotice[e] ? l`
                <div class="preset-notice" role="status">
                  ${x("mdi:alert-circle-outline", 14)}
                  <span>This thermostat has no available presets.</span>
                </div>
              ` : ""}
          ${d && p.length > 0 ? l`
                <select
                  class="select"
                  .value=${h}
                  ?disabled=${this.disabled}
                  @change=${(b) => this._update(e, {
        attributes: {
          ...s,
          preset_mode: b.target.value
        }
      })}
                >
                  ${p.map(
        (b) => l`
                      <option value=${b} ?selected=${h === b}>
                        ${He(b)}
                      </option>
                    `
      )}
                </select>
              ` : ""}
        </div>
      `;
    }
    if (i === "fan" && a === "on") {
      const o = typeof s.percentage == "number", n = o ? Number(s.percentage) : 50;
      return l`
        <div class="control-box">
          <div class="control-box-head">
            <label class="toggle-label">
              <input
                type="checkbox"
                .checked=${o}
                ?disabled=${this.disabled}
                @change=${(c) => {
        const r = c.target.checked, d = { ...s };
        r ? d.percentage = n : delete d.percentage, this._update(e, { attributes: d });
      }}
              />
              <span>Speed</span>
            </label>
            ${o ? l`<span class="range-val">${n}%</span>` : ""}
          </div>
          ${o ? l`
                <div class="range-row">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    .value=${String(n)}
                    ?disabled=${this.disabled}
                    @input=${(c) => this._update(e, {
        attributes: {
          ...s,
          percentage: Number(c.target.value)
        }
      })}
                  />
                </div>
              ` : ""}
        </div>
      `;
    }
    if (i === "media_player" && a !== "off") {
      const o = typeof s.volume_level == "number", n = Math.round(Number(o ? s.volume_level : 0.4) * 100);
      return l`
        <div class="control-box">
          <div class="control-box-head">
            <label class="toggle-label">
              <input
                type="checkbox"
                .checked=${o}
                ?disabled=${this.disabled}
                @change=${(c) => {
        const r = c.target.checked, d = { ...s };
        r ? d.volume_level = n / 100 : delete d.volume_level, this._update(e, { attributes: d });
      }}
              />
              <span>Volume</span>
            </label>
            ${o ? l`<span class="range-val">${n}%</span>` : ""}
          </div>
          ${o ? l`
                <div class="range-row">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    .value=${String(n)}
                    ?disabled=${this.disabled}
                    @input=${(c) => this._update(e, {
        attributes: {
          ...s,
          volume_level: Number(c.target.value) / 100
        }
      })}
                  />
                </div>
              ` : ""}
        </div>
      `;
    }
    return "";
  }
  _renderRawStateControls(t, e) {
    return l`
      <div class="controls-grid">
        <div>
          <label class="field-label">Entity ID</label>
          <input
            class="input"
            placeholder="e.g. light.living_room_lamp"
            .value=${t.entity_id || ""}
            ?disabled=${this.disabled}
            @change=${(i) => this._update(e, {
      entity_id: i.target.value.trim() || null
    })}
          />
        </div>
        <div>
          <label class="field-label">Required State</label>
          <input
            class="input"
            placeholder="e.g. on, home, heat"
            .value=${t.state || ""}
            ?disabled=${this.disabled}
            @change=${(i) => this._update(e, {
      state: i.target.value || null
    })}
          />
        </div>
        <div>
          <label class="field-label">Must NOT Be State</label>
          <input
            class="input"
            placeholder="optional"
            .value=${t.not_state || ""}
            ?disabled=${this.disabled}
            @change=${(i) => this._update(e, {
      not_state: i.target.value || null
    })}
          />
        </div>
        <div>
          <label class="field-label">Attribute Name</label>
          <input
            class="input"
            placeholder="optional single attribute"
            .value=${t.attribute || ""}
            ?disabled=${this.disabled}
            @change=${(i) => this._update(e, {
      attribute: i.target.value.trim() || null
    })}
          />
        </div>
      </div>
      <div style="margin-top:8px;">
        <label class="field-label">Required Attributes (JSON)</label>
        <textarea
          class="textarea"
          rows="2"
          .value=${JSON.stringify(t.attributes || {})}
          ?disabled=${this.disabled}
          @change=${(i) => {
      try {
        const s = JSON.parse(i.target.value || "{}");
        s && typeof s == "object" && !Array.isArray(s) && this._update(e, { attributes: s });
      } catch {
      }
    }}
        ></textarea>
      </div>
    `;
  }
  render() {
    var i;
    const e = Object.keys(((i = this.hass) == null ? void 0 : i.states) || {}).sort().filter((s) => s.startsWith("zone."));
    return l`
      <div class="section">
        <div class="top-bar">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <div class="title-wrap">
              <div class="title-row">
                <strong style="font-size:13px;">${this.title}</strong>
                <span class="count-badge">${this.conditions.length}</span>
              </div>
              ${this.subtitle ? l`<span class="subtitle">${this.subtitle}</span>` : ""}
            </div>
            ${this.conditions.length > 1 ? l`
                  <select
                    class="select"
                    style="width:auto; padding:4px 8px;"
                    .value=${this.mode}
                    ?disabled=${this.disabled}
                    @change=${(s) => this._emit(
      this.conditions,
      s.target.value
    )}
                  >
                    <option value="all" ?selected=${this.mode === "all"}>Match ALL (AND)</option>
                    <option value="any" ?selected=${this.mode === "any"}>Match ANY (OR)</option>
                  </select>
                ` : ""}
          </div>
          ${this.disabled ? "" : l`
                <button type="button" class="btn btn-sm" @click=${this._addCondition}>
                  ${x("mdi:plus", 14)} Add Condition
                </button>
              `}
        </div>

        ${this.conditions.length === 0 && !this.collapsible ? l`<div style="font-size:12px; color:var(--cs-text-muted); margin-top:8px;">
              No conditions set — actions always run at scheduled times.
            </div>` : ""}

        ${this.conditions.map((s, a) => {
      var d;
      const o = s.type === "state" ? we(s.entity_id, this.hass) : null, n = o !== null && !s.not_state && !s.attribute && (!s.state || o.some((p) => p.value === s.state)), c = !!this.rawOpen[a] || !n, r = s.state && (o != null && o.some((p) => p.value === s.state)) ? s.state : ((d = o == null ? void 0 : o[0]) == null ? void 0 : d.value) || "";
      return l`
            <div class="cond-card">
              <div class="cond-top">
                <strong style="font-size:13px;">${$s(s, this.hass)}</strong>
                <div class="cond-top-controls">
                  <select
                    class="select"
                    style="width:auto;"
                    .value=${s.type}
                    ?disabled=${this.disabled}
                    @change=${(p) => {
        const u = p.target.value;
        u === "sun" ? this._update(a, {
          type: u,
          sun_state: s.sun_state || "below_horizon"
        }) : u === "zone" ? this._update(a, {
          type: u,
          zone: s.zone || "home"
        }) : u === "state" ? this._update(a, {
          type: u,
          state: s.state || je(s.entity_id, this.hass)
        }) : this._update(a, { type: u });
      }}
                  >
                    <option value="state" ?selected=${s.type === "state"}>Entity State</option>
                    <option value="numeric_state" ?selected=${s.type === "numeric_state"}>Numeric Threshold</option>
                    <option value="zone" ?selected=${s.type === "zone"}>Person / Zone</option>
                    <option value="sun" ?selected=${s.type === "sun"}>Sun Elevation</option>
                  </select>

                  ${s.type === "state" && o !== null && !this.disabled ? l`
                        <button
                          type="button"
                          class="btn btn-sm"
                          @click=${() => {
        if (c) {
          this.rawOpen = { ...this.rawOpen, [a]: !1 };
          const p = s.state && o.some((u) => u.value === s.state) ? s.state : o[0].value;
          this._update(a, {
            not_state: null,
            attribute: null,
            state: p
          });
        } else
          this.rawOpen = { ...this.rawOpen, [a]: !0 };
      }}
                        >
                          ${c ? "Smart UI" : "Raw"}
                        </button>
                      ` : ""}

                  <button
                    type="button"
                    class="btn btn-icon btn-sm btn-danger"
                    title="Remove condition"
                    ?disabled=${this.disabled}
                    @click=${() => this._remove(a)}
                  >
                    ${x("mdi:delete", 14)}
                  </button>
                </div>
              </div>

              ${s.type === "state" ? c ? this._renderRawStateControls(s, a) : l`
                      <div style="margin-bottom:8px;">
                        <label class="field-label">Entity</label>
                        <cs-entity-picker
                          .hass=${this.hass}
                          .value=${s.entity_id || ""}
                          .clearOnSelect=${!1}
                          .disabled=${this.disabled}
                          placeholder="Search entity..."
                          @entity-selected=${(p) => {
        const u = p.detail;
        this._clearNoPresetNotices();
        const h = Y(s.entity_id || void 0), b = Y(u), y = we(u, this.hass), $ = !!s.state && (!y || y.some((v) => v.value === s.state));
        h !== b || !$ ? this._update(a, {
          entity_id: u,
          state: je(u, this.hass),
          attributes: {},
          not_state: null,
          attribute: null
        }) : this._update(a, { entity_id: u });
      }}
                        ></cs-entity-picker>
                      </div>

                      <div class="controls-grid">
                        <div class="control-box">
                          <label class="field-label">Required State</label>
                          <select
                            class="select"
                            .value=${r}
                            ?disabled=${this.disabled}
                            @change=${(p) => {
        const u = p.target.value, h = u === "off" || u === "closed";
        if (h && Y(s.entity_id || void 0) === "climate") {
          const b = {
            ...s.attributes || {}
          };
          delete b.temperature, this._update(a, {
            state: u,
            attributes: b
          });
        } else
          this._update(a, {
            state: u,
            ...h ? { attributes: {} } : {}
          });
      }}
                          >
                            ${o.map(
        (p) => l`
                                <option
                                  value=${p.value}
                                  ?selected=${r === p.value}
                                >
                                  ${p.label}
                                </option>
                              `
      )}
                          </select>
                        </div>

                        ${this._renderAttributeControls(s, a)}
                      </div>
                    ` : l`
                    <div class="grid">
                      ${s.type !== "sun" ? l`
                            <div>
                              <label class="field-label">Entity</label>
                              <cs-entity-picker
                                .hass=${this.hass}
                                .value=${s.entity_id || ""}
                                .clearOnSelect=${!1}
                                .disabled=${this.disabled}
                                placeholder="Search entity..."
                                @entity-selected=${(p) => this._update(a, { entity_id: p.detail })}
                              ></cs-entity-picker>
                            </div>
                          ` : ""}

                      ${s.type === "numeric_state" ? l`
                            <div>
                              <label class="field-label">Above</label>
                              <input
                                class="input"
                                type="number"
                                .value=${s.above !== null ? String(s.above) : ""}
                                ?disabled=${this.disabled}
                                @change=${(p) => {
        const u = p.target.value;
        this._update(a, { above: u === "" ? null : Number(u) });
      }}
                              />
                            </div>
                            <div>
                              <label class="field-label">Below</label>
                              <input
                                class="input"
                                type="number"
                                .value=${s.below !== null ? String(s.below) : ""}
                                ?disabled=${this.disabled}
                                @change=${(p) => {
        const u = p.target.value;
        this._update(a, { below: u === "" ? null : Number(u) });
      }}
                              />
                            </div>
                          ` : ""}

                      ${s.type === "zone" ? l`
                            <div>
                              <label class="field-label">Zone</label>
                              <select
                                class="select"
                                .value=${s.zone || "home"}
                                ?disabled=${this.disabled}
                                @change=${(p) => this._update(a, {
        zone: p.target.value
      })}
                              >
                                <option value="home" ?selected=${(s.zone || "home") === "home"}>home</option>
                                <option value="not_home" ?selected=${s.zone === "not_home"}>not_home</option>
                                ${e.map(
        (p) => l`<option value=${p} ?selected=${s.zone === p}>${p}</option>`
      )}
                              </select>
                            </div>
                          ` : ""}

                      ${s.type === "sun" ? l`
                            <div>
                              <label class="field-label">Sun State</label>
                              <select
                                class="select"
                                .value=${s.sun_state || "below_horizon"}
                                ?disabled=${this.disabled}
                                @change=${(p) => this._update(a, {
        sun_state: p.target.value
      })}
                              >
                                <option
                                  value="below_horizon"
                                  ?selected=${(s.sun_state || "below_horizon") === "below_horizon"}
                                >
                                  Below Horizon (Night)
                                </option>
                                <option
                                  value="above_horizon"
                                  ?selected=${s.sun_state === "above_horizon"}
                                >
                                  Above Horizon (Day)
                                </option>
                              </select>
                            </div>
                          ` : ""}
                    </div>
                  `}
            </div>
          `;
    })}

        ${this.showBinarySensorOption && this.conditions.length > 0 ? l`
              <label class="checkbox-row">
                <input
                  type="checkbox"
                  .checked=${this.affectsBinarySensor}
                  ?disabled=${this.disabled}
                  @change=${(s) => this._emit(
      this.conditions,
      this.mode,
      s.target.checked
    )}
                />
                <span>Also hold <code>binary_sensor</code> OFF when conditions aren't met</span>
              </label>
            ` : ""}
      </div>
    `;
  }
};
T.styles = [
  G,
  I`
      .section {
        border: 1px solid var(--cs-divider);
        border-radius: 10px;
        padding: 10px 12px;
        background: var(--cs-bg);
      }
      .top-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .title-wrap {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .title-row {
        display: flex;
        align-items: center;
        gap: 7px;
        flex-wrap: wrap;
      }
      .count-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 20px;
        height: 20px;
        padding: 0 6px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 600;
        background: var(--cs-surface);
        color: var(--cs-text-muted);
        border: 1px solid var(--cs-divider);
      }
      .subtitle {
        font-size: 11px;
        color: var(--cs-text-muted);
      }
      .cond-card {
        background: var(--cs-card);
        border: 1px solid var(--cs-divider);
        border-radius: 10px;
        padding: 10px;
        margin-top: 8px;
      }
      .cond-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        margin-bottom: 8px;
      }
      .cond-top-controls {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 8px;
        margin-top: 8px;
      }
      .controls-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: 10px;
        align-items: start;
      }
      .control-box {
        background: var(--cs-bg);
        border: 1px solid var(--cs-divider);
        border-radius: 8px;
        padding: 8px 10px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .control-box-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .toggle-label {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        font-weight: 600;
        color: var(--cs-text-muted);
        cursor: pointer;
      }
      .range-row {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .range-row input[type="range"] {
        width: 100%;
      }
      .range-val {
        font-size: 12px;
        font-weight: 600;
        color: var(--cs-primary);
        background: color-mix(in srgb, var(--cs-primary) 12%, transparent);
        padding: 2px 7px;
        border-radius: 999px;
      }
      .checkbox-row {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        margin-top: 10px;
      }
      .preset-notice {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 6px 8px;
        border-radius: 6px;
        background: color-mix(in srgb, var(--cs-warning) 16%, transparent);
        border: 1px solid color-mix(in srgb, var(--cs-warning) 42%, transparent);
        color: var(--cs-warning);
        font-size: 11px;
        line-height: 1.35;
      }
      @media (max-width: 520px) {
        .controls-grid {
          grid-template-columns: 1fr;
        }
      }
    `
];
R([
  f({ type: Array })
], T.prototype, "conditions", 2);
R([
  f({ type: String })
], T.prototype, "mode", 2);
R([
  f({ type: Boolean })
], T.prototype, "affectsBinarySensor", 2);
R([
  f({ type: String })
], T.prototype, "title", 2);
R([
  f({ type: String })
], T.prototype, "subtitle", 2);
R([
  f({ type: Boolean })
], T.prototype, "showBinarySensorOption", 2);
R([
  f({ type: Boolean })
], T.prototype, "collapsible", 2);
R([
  f({ attribute: !1 })
], T.prototype, "hass", 2);
R([
  f({ type: Boolean })
], T.prototype, "disabled", 2);
R([
  m()
], T.prototype, "rawOpen", 2);
R([
  m()
], T.prototype, "noPresetNotice", 2);
T = R([
  Z("cs-condition-builder")
], T);
var ks = Object.defineProperty, Ss = Object.getOwnPropertyDescriptor, le = (t, e, i, s) => {
  for (var a = s > 1 ? void 0 : s ? Ss(e, i) : e, o = t.length - 1, n; o >= 0; o--)
    (n = t[o]) && (a = (s ? n(e, i, a) : n(a)) || a);
  return s && a && ks(e, i, a), a;
};
const mt = [
  { icon: "mdi:calendar-clock", label: "Schedule" },
  { icon: "mdi:lightbulb", label: "Lightbulb" },
  { icon: "mdi:lamp", label: "Lamp" },
  { icon: "mdi:weather-sunset", label: "Sunset" },
  { icon: "mdi:weather-sunrise", label: "Sunrise" },
  { icon: "mdi:weather-night", label: "Night" },
  { icon: "mdi:home-automation", label: "Home" },
  { icon: "mdi:thermostat", label: "Climate" },
  { icon: "mdi:blinds", label: "Blinds" },
  { icon: "mdi:fan", label: "Fan" },
  { icon: "mdi:power-plug", label: "Plug" },
  { icon: "mdi:shield-home", label: "Security" },
  { icon: "mdi:television", label: "TV" },
  { icon: "mdi:speaker", label: "Speaker" },
  { icon: "mdi:door", label: "Door" },
  { icon: "mdi:garage", label: "Garage" },
  { icon: "mdi:coffee", label: "Coffee" },
  { icon: "mdi:bed", label: "Bedtime" }
], As = /^[a-z0-9_-]+:[a-z0-9_-]+$/i;
let W = class extends P {
  constructor() {
    super(...arguments), this.value = "mdi:calendar-clock", this.disabled = !1, this.open = !1, this.search = "", this.haPickerReady = typeof customElements < "u" && !!customElements.get("ha-icon-picker"), this._onDocPointerDown = (t) => {
      t.composedPath().includes(this) || (this.open = !1);
    };
  }
  connectedCallback() {
    super.connectedCallback(), document.addEventListener("pointerdown", this._onDocPointerDown), typeof customElements < "u" && !this.haPickerReady && typeof customElements.whenDefined == "function" && customElements.whenDefined("ha-icon-picker").then(() => {
      this.haPickerReady = !0;
    });
  }
  disconnectedCallback() {
    super.disconnectedCallback(), document.removeEventListener("pointerdown", this._onDocPointerDown);
  }
  _emit(t) {
    this.dispatchEvent(
      new CustomEvent("value-changed", {
        detail: t,
        bubbles: !0,
        composed: !0
      })
    );
  }
  _select(t) {
    this.open = !1, this.search = "", this._emit(t);
  }
  render() {
    var s;
    if (this.haPickerReady)
      return l`
        <ha-icon-picker
          .hass=${this.hass}
          .value=${this.value || "mdi:calendar-clock"}
          .disabled=${this.disabled}
          @value-changed=${(a) => {
        var o;
        a.stopPropagation(), (o = a.detail) != null && o.value && this._emit(a.detail.value);
      }}
        ></ha-icon-picker>
      `;
    const t = this.search.trim().toLowerCase(), e = mt.filter(
      (a) => !t || a.label.toLowerCase().includes(t) || a.icon.toLowerCase().includes(t)
    ), i = As.test(t) ? t : "";
    return l`
      <button
        type="button"
        class="trigger"
        ?disabled=${this.disabled}
        @click=${() => this.open = !this.open}
      >
        <span class="trigger-main">
          ${x(this.value || "mdi:calendar-clock", 18)}
          <span class="trigger-text">
            ${((s = mt.find((a) => a.icon === this.value)) == null ? void 0 : s.label) || this.value || "mdi:calendar-clock"}
          </span>
        </span>
        ${x(this.open ? "mdi:chevron-up" : "mdi:chevron-down", 16)}
      </button>

      ${this.open ? l`
            <div class="popover">
              <input
                class="input"
                placeholder="Search icons or type prefix:name..."
                .value=${this.search}
                @input=${(a) => this.search = a.target.value}
              />

              ${i ? l`
                    <button
                      type="button"
                      class="btn btn-sm"
                      @click=${() => this._select(i)}
                    >
                      ${x(i, 16)} Use "${i}"
                    </button>
                  ` : ""}

              <div class="grid">
                ${e.map(
      (a) => l`
                    <button
                      type="button"
                      class="icon-tile ${this.value === a.icon ? "selected" : ""}"
                      title=${a.icon}
                      @click=${() => this._select(a.icon)}
                    >
                      ${x(a.icon, 20)}
                      <span>${a.label}</span>
                    </button>
                  `
    )}
              </div>
            </div>
          ` : ""}
    `;
  }
};
W.styles = [
  G,
  I`
      :host {
        position: relative;
        display: block;
      }
      ha-icon-picker {
        display: block;
        width: 100%;
      }
      .trigger {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 7px 10px;
        border-radius: 8px;
        border: 1px solid var(--cs-divider);
        background: var(--cs-bg);
        color: var(--cs-text);
        font-family: inherit;
        font-size: 13px;
        cursor: pointer;
        text-align: left;
        touch-action: manipulation;
      }
      .trigger:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }
      .trigger-main {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
      }
      .trigger-text {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .popover {
        position: absolute;
        top: calc(100% + 4px);
        left: 0;
        right: 0;
        min-width: 240px;
        z-index: 40;
        background: var(--cs-card);
        border: 1px solid var(--cs-divider);
        border-radius: 10px;
        box-shadow: 0 10px 28px rgba(15, 23, 42, 0.22);
        padding: 10px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(72px, 1fr));
        gap: 6px;
        max-height: 220px;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        overscroll-behavior: contain;
      }
      .icon-tile {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;
        padding: 9px 4px;
        border-radius: 8px;
        border: 1px solid var(--cs-divider);
        background: var(--cs-bg);
        color: var(--cs-text);
        cursor: pointer;
        font-size: 11px;
        font-family: inherit;
        touch-action: manipulation;
      }
      .icon-tile:hover {
        background: var(--cs-surface);
      }
      .icon-tile.selected {
        border-color: var(--cs-primary);
        background: color-mix(in srgb, var(--cs-primary) 14%, transparent);
        color: var(--cs-primary);
        font-weight: 600;
      }
      @media (max-width: 640px), (pointer: coarse) {
        .trigger {
          min-height: 44px;
          font-size: 16px;
        }
      }
    `
];
le([
  f({ attribute: !1 })
], W.prototype, "hass", 2);
le([
  f({ type: String })
], W.prototype, "value", 2);
le([
  f({ type: Boolean })
], W.prototype, "disabled", 2);
le([
  m()
], W.prototype, "open", 2);
le([
  m()
], W.prototype, "search", 2);
le([
  m()
], W.prototype, "haPickerReady", 2);
W = le([
  Z("cs-icon-picker")
], W);
var Es = Object.defineProperty, Os = Object.getOwnPropertyDescriptor, V = (t, e, i, s) => {
  for (var a = s > 1 ? void 0 : s ? Os(e, i) : e, o = t.length - 1, n; o >= 0; o--)
    (n = t[o]) && (a = (s ? n(e, i, a) : n(a)) || a);
  return s && a && Es(e, i, a), a;
};
const Cs = [
  { value: "dawn", label: "Dawn" },
  { value: "sunrise", label: "Sunrise" },
  { value: "solar_noon", label: "Solar Noon" },
  { value: "sunset", label: "Sunset" },
  { value: "dusk", label: "Dusk" },
  { value: "solar_midnight", label: "Solar Midnight" }
], Ms = [
  { value: "civil", label: "Civil" },
  { value: "nautical", label: "Nautical" },
  { value: "astronomical", label: "Astronomical" }
], Ns = Array.from({ length: 24 }, (t, e) => String(e).padStart(2, "0")), Ps = Array.from({ length: 60 }, (t, e) => String(e).padStart(2, "0")), Ts = ["00", "15", "30", "45"];
let H = class extends P {
  constructor() {
    super(...arguments), this.value = {
      kind: "fixed",
      time: "08:00",
      sun_event: null,
      offset_minutes: 0,
      clamp_min: null,
      clamp_max: null
    }, this.weekdays = [0, 1, 2, 3, 4, 5, 6], this.label = "Time", this.disabled = !1, this.previewNext = null, this.previewToday = null, this.showBounds = !1, this.offsetDirection = "after", this.wheelOpen = !1, this.lastFixedTime = "08:00", this.lastSunEvent = "sunset", this.lastOffsetMinutes = 0, this.lastOffsetDirection = "after", this._onDocPointerDown = (t) => {
      t.composedPath().includes(this) || (this.wheelOpen = !1);
    };
  }
  connectedCallback() {
    super.connectedCallback(), document.addEventListener("pointerdown", this._onDocPointerDown), (this.value.clamp_min || this.value.clamp_max) && (this.showBounds = !0), this._syncMemoryFromValue(this.value), this._refreshPreview();
  }
  disconnectedCallback() {
    super.disconnectedCallback(), document.removeEventListener("pointerdown", this._onDocPointerDown);
  }
  updated(t) {
    t.has("value") && this._syncMemoryFromValue(this.value), (t.has("value") || t.has("weekdays")) && this._refreshPreview(), t.has("wheelOpen") && this.wheelOpen && this._scrollWheelToSelection();
  }
  _syncMemoryFromValue(t) {
    if (t.kind === "fixed" && t.time)
      this.lastFixedTime = t.time;
    else if (t.kind === "sun") {
      t.sun_event && (this.lastSunEvent = t.sun_event);
      const e = t.offset_minutes ?? 0;
      this.lastOffsetMinutes = e, e < 0 ? (this.offsetDirection = "before", this.lastOffsetDirection = "before") : e > 0 && (this.offsetDirection = "after", this.lastOffsetDirection = "after");
    }
  }
  _scrollWheelToSelection() {
    requestAnimationFrame(() => {
      var e;
      const t = (e = this.shadowRoot) == null ? void 0 : e.querySelectorAll(".wheel-opt.selected");
      t == null || t.forEach((i) => {
        i.scrollIntoView({ block: "center" });
      });
    });
  }
  async _refreshPreview() {
    if (!this.api || this.value.kind !== "sun") {
      this.previewNext = null, this.previewToday = null;
      return;
    }
    try {
      const t = await this.api.previewSun(this.value, this.weekdays);
      this.previewNext = t.next, this.previewToday = t.today;
    } catch {
      this.previewNext = null;
    }
  }
  _emit(t) {
    this.dispatchEvent(
      new CustomEvent("value-changed", {
        detail: t,
        bubbles: !0,
        composed: !0
      })
    );
  }
  _setKind(t) {
    t !== this.value.kind && (this.wheelOpen = !1, t === "fixed" ? (this.value.sun_event && (this.lastSunEvent = this.value.sun_event), this.lastOffsetMinutes = this.value.offset_minutes ?? 0, this.lastOffsetDirection = this.offsetDirection, this._emit({
      kind: "fixed",
      time: this.lastFixedTime || "08:00",
      sun_event: null,
      offset_minutes: 0,
      clamp_min: this.value.clamp_min,
      clamp_max: this.value.clamp_max
    })) : (this.value.time && (this.lastFixedTime = this.value.time), this.offsetDirection = this.lastOffsetDirection, this._emit({
      kind: "sun",
      time: null,
      sun_event: this.lastSunEvent || "sunset",
      offset_minutes: this.lastOffsetMinutes,
      clamp_min: this.value.clamp_min,
      clamp_max: this.value.clamp_max
    })));
  }
  _applyOffset(t, e) {
    const i = Number.isNaN(t) ? 0 : Math.max(0, Math.min(720, Math.round(t)));
    this.offsetDirection = e, this.lastOffsetDirection = e;
    const s = i === 0 ? 0 : e === "before" ? -i : i;
    this.lastOffsetMinutes = s, this._emit({ ...this.value, offset_minutes: s });
  }
  _isCoarsePointer() {
    return typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(pointer: coarse)").matches;
  }
  _setFixedParts(t, e) {
    const i = `${t}:${e}`;
    this.lastFixedTime = i, this._emit({ ...this.value, kind: "fixed", time: i });
  }
  _renderFixedInput() {
    const t = this.value.time || "08:00", [e = "08", i = "00"] = t.split(":");
    return this._isCoarsePointer() ? l`
        <input
          class="input native-time"
          type="time"
          .value=${t}
          ?disabled=${this.disabled}
          @click=${(s) => {
      var o;
      const a = s.currentTarget;
      (o = a.showPicker) == null || o.call(a);
    }}
          @change=${(s) => {
      const a = s.target.value || "08:00";
      this.lastFixedTime = a, this._emit({ ...this.value, kind: "fixed", time: a });
    }}
        />
      ` : l`
      <div class="wheel-wrap">
        <button
          type="button"
          class="wheel-trigger"
          ?disabled=${this.disabled}
          @click=${() => this.wheelOpen = !this.wheelOpen}
        >
          <span>${t}</span>
          ${x("mdi:clock-outline", 18)}
        </button>

        ${this.wheelOpen && !this.disabled ? l`
              <div class="wheel-popover">
                <div class="wheel-cols">
                  <div>
                    <div class="wheel-col-title">Hour</div>
                    <div class="wheel-drum">
                      ${Ns.map(
      (s) => l`
                          <button
                            type="button"
                            class="wheel-opt ${s === e ? "selected" : ""}"
                            @click=${() => this._setFixedParts(s, i)}
                          >
                            ${s}
                          </button>
                        `
    )}
                    </div>
                  </div>
                  <div>
                    <div class="wheel-col-title">Minute</div>
                    <div class="wheel-drum">
                      ${Ps.map(
      (s) => l`
                          <button
                            type="button"
                            class="wheel-opt ${s === i ? "selected" : ""}"
                            @click=${() => this._setFixedParts(e, s)}
                          >
                            ${s}
                          </button>
                        `
    )}
                    </div>
                  </div>
                </div>

                <div class="quick-mins">
                  ${Ts.map(
      (s) => l`
                      <button
                        type="button"
                        class="btn btn-sm ${s === i ? "btn-primary" : ""}"
                        @click=${() => this._setFixedParts(e, s)}
                      >
                        :${s}
                      </button>
                    `
    )}
                  <button
                    type="button"
                    class="btn btn-sm"
                    @click=${() => this.wheelOpen = !1}
                  >
                    Done
                  </button>
                </div>
              </div>
            ` : ""}
      </div>
    `;
  }
  render() {
    const t = this.value.kind === "sun", { category: e, twilight: i } = ns(this.value.sun_event), s = e === "dawn" || e === "dusk", a = Math.abs(this.value.offset_minutes ?? 0), o = a === 0 ? `At exact ${Ge(this.value)}` : Ge(this.value);
    return l`
      <div class="box">
        <div class="top-row">
          <span class="field-label" style="margin:0;">${this.label}</span>
          <div class="seg">
            <button
              type="button"
              class=${t ? "" : "active"}
              ?disabled=${this.disabled}
              @click=${() => this._setKind("fixed")}
            >
              Fixed Time
            </button>
            <button
              type="button"
              class=${t ? "active" : ""}
              ?disabled=${this.disabled}
              @click=${() => this._setKind("sun")}
            >
              Sun Event
            </button>
          </div>
        </div>

        ${t ? l`
              <div class="sun-grid">
                <div style=${s ? "" : "grid-column: 1 / -1;"}>
                  <label class="field-label">Sun Event</label>
                  <select
                    class="select"
                    .value=${e}
                    ?disabled=${this.disabled}
                    @change=${(n) => {
      const c = n.target.value, r = ht(c, i);
      this.lastSunEvent = r, this._emit({
        ...this.value,
        kind: "sun",
        sun_event: r
      });
    }}
                  >
                    ${Cs.map(
      (n) => l`<option value=${n.value} ?selected=${n.value === e}>
                          ${n.label}
                        </option>`
    )}
                  </select>
                </div>

                ${s ? l`
                      <div>
                        <label class="field-label">Twilight Type</label>
                        <select
                          class="select"
                          .value=${i}
                          ?disabled=${this.disabled}
                          @change=${(n) => {
      const c = n.target.value, r = ht(e, c);
      this.lastSunEvent = r, this._emit({
        ...this.value,
        kind: "sun",
        sun_event: r
      });
    }}
                        >
                          ${Ms.map(
      (n) => l`<option value=${n.value} ?selected=${n.value === i}>
                                ${n.label}
                              </option>`
    )}
                        </select>
                      </div>
                    ` : ""}

                <div>
                  <label class="field-label">Offset (minutes)</label>
                  <input
                    class="input"
                    type="number"
                    inputmode="numeric"
                    min="0"
                    max="720"
                    step="1"
                    .value=${String(a)}
                    ?disabled=${this.disabled}
                    @change=${(n) => {
      const c = parseInt(
        n.target.value || "0",
        10
      );
      this._applyOffset(c, this.offsetDirection);
    }}
                  />
                </div>

                <div>
                  <label class="field-label">Timing</label>
                  <select
                    class="select"
                    .value=${this.offsetDirection}
                    ?disabled=${this.disabled}
                    @change=${(n) => {
      const c = n.target.value;
      this._applyOffset(a, c);
    }}
                  >
                    <option value="before" ?selected=${this.offsetDirection === "before"}>
                      Before event
                    </option>
                    <option value="after" ?selected=${this.offsetDirection === "after"}>
                      After event
                    </option>
                  </select>
                </div>
              </div>

              <div class="preview-line">
                <span style="display:inline-flex; align-items:center; gap:5px; flex-wrap:wrap;">
                  ${x("mdi:weather-sunset", 14)}
                  <span>${o}</span>
                  ${this.previewNext ? l`<span>· Next: <strong>${X(this.previewNext)}</strong></span>
                        ${this.previewToday ? l`<span>(Today ${X(this.previewToday)})</span>` : ""}` : ""}
                </span>
                <button
                  type="button"
                  class="link-btn"
                  @click=${() => this.showBounds = !this.showBounds}
                >
                  ${this.showBounds ? "Hide bounds" : "Min/max bounds"}
                </button>
              </div>

              ${this.showBounds ? l`
                    <div class="bounds-row">
                      <div>
                        <label class="field-label">Earliest (min)</label>
                        <input
                          class="input"
                          type="time"
                          .value=${this.value.clamp_min || ""}
                          ?disabled=${this.disabled}
                          @change=${(n) => this._emit({
      ...this.value,
      clamp_min: n.target.value || null
    })}
                        />
                      </div>
                      <div>
                        <label class="field-label">Latest (max)</label>
                        <input
                          class="input"
                          type="time"
                          .value=${this.value.clamp_max || ""}
                          ?disabled=${this.disabled}
                          @change=${(n) => this._emit({
      ...this.value,
      clamp_max: n.target.value || null
    })}
                        />
                      </div>
                    </div>
                  ` : ""}
            ` : this._renderFixedInput()}
      </div>
    `;
  }
};
H.styles = [
  G,
  I`
      :host {
        position: relative;
        display: block;
      }
      .box {
        background: var(--cs-bg);
        border: 1px solid var(--cs-divider);
        border-radius: 10px;
        padding: 10px 12px;
      }
      .top-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        margin-bottom: 8px;
      }
      .seg {
        display: inline-flex;
        border: 1px solid var(--cs-divider);
        border-radius: 8px;
        overflow: hidden;
      }
      .seg button {
        border: none;
        background: transparent;
        color: var(--cs-text-muted);
        padding: 5px 10px;
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
        font-family: inherit;
        touch-action: manipulation;
      }
      .seg button.active {
        background: var(--cs-primary);
        color: #fff;
      }
      .sun-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        align-items: end;
      }
      .preview-line {
        margin-top: 8px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        font-size: 12px;
        color: var(--cs-text-muted);
      }
      .bounds-row {
        margin-top: 8px;
        padding-top: 8px;
        border-top: 1px dashed var(--cs-divider);
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      .link-btn {
        background: none;
        border: none;
        color: var(--cs-primary);
        cursor: pointer;
        font-size: 11px;
        padding: 0;
        font-family: inherit;
      }
      .wheel-wrap {
        position: relative;
      }
      .wheel-trigger {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 12px;
        border-radius: 8px;
        border: 1px solid var(--cs-divider);
        background: var(--cs-card);
        color: var(--cs-text);
        font-size: 15px;
        font-weight: 600;
        cursor: pointer;
        font-family: inherit;
        touch-action: manipulation;
      }
      .wheel-trigger:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }
      .wheel-popover {
        position: absolute;
        top: calc(100% + 4px);
        left: 0;
        z-index: 45;
        width: min(260px, 100%);
        min-width: 220px;
        background: var(--cs-card);
        border: 1px solid var(--cs-divider);
        border-radius: 12px;
        box-shadow: 0 12px 30px rgba(15, 23, 42, 0.24);
        padding: 10px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .wheel-cols {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      .wheel-col-title {
        text-align: center;
        font-size: 11px;
        font-weight: 600;
        color: var(--cs-text-muted);
        margin-bottom: 4px;
      }
      .wheel-drum {
        height: 176px;
        overflow-y: auto;
        scroll-snap-type: y mandatory;
        border: 1px solid var(--cs-divider);
        border-radius: 8px;
        background: var(--cs-bg);
        padding: 4px;
        -webkit-overflow-scrolling: touch;
        overscroll-behavior: contain;
      }
      .wheel-opt {
        width: 100%;
        border: none;
        background: transparent;
        color: var(--cs-text);
        padding: 6px 4px;
        border-radius: 6px;
        font-size: 14px;
        font-weight: 500;
        text-align: center;
        cursor: pointer;
        scroll-snap-align: center;
        font-family: inherit;
        display: block;
      }
      .wheel-opt:hover {
        background: var(--cs-surface);
      }
      .wheel-opt.selected {
        background: var(--cs-primary);
        color: #fff;
        font-weight: 700;
      }
      .quick-mins {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 4px;
      }
      .native-time {
        min-height: 44px;
        font-size: 16px;
        font-weight: 600;
      }
      @media (max-width: 480px) {
        .sun-grid,
        .bounds-row {
          grid-template-columns: 1fr;
        }
      }
    `
];
V([
  f({ type: Object })
], H.prototype, "value", 2);
V([
  f({ type: Array })
], H.prototype, "weekdays", 2);
V([
  f({ type: String })
], H.prototype, "label", 2);
V([
  f({ attribute: !1 })
], H.prototype, "api", 2);
V([
  f({ type: Boolean })
], H.prototype, "disabled", 2);
V([
  m()
], H.prototype, "previewNext", 2);
V([
  m()
], H.prototype, "previewToday", 2);
V([
  m()
], H.prototype, "showBounds", 2);
V([
  m()
], H.prototype, "offsetDirection", 2);
V([
  m()
], H.prototype, "wheelOpen", 2);
H = V([
  Z("cs-time-spec-picker")
], H);
var Ds = Object.defineProperty, zs = Object.getOwnPropertyDescriptor, A = (t, e, i, s) => {
  for (var a = s > 1 ? void 0 : s ? zs(e, i) : e, o = t.length - 1, n; o >= 0; o--)
    (n = t[o]) && (a = (s ? n(e, i, a) : n(a)) || a);
  return s && a && Ds(e, i, a), a;
};
function Ne(t = "window") {
  const e = Math.random().toString(36).slice(2, 10);
  return t === "point" ? {
    id: e,
    entry_type: "point",
    label: "",
    weekdays: [0, 1, 2, 3, 4, 5, 6],
    start: null,
    end: null,
    at: {
      kind: "fixed",
      time: "08:00",
      sun_event: null,
      offset_minutes: 0,
      clamp_min: null,
      clamp_max: null
    },
    crosses_midnight: !1,
    pulse_seconds: 2,
    start_actions: [],
    end_actions: [],
    actions: [],
    start_conditions: [],
    start_condition_mode: "all",
    end_conditions: [],
    end_condition_mode: "all"
  } : {
    id: e,
    entry_type: "window",
    label: "",
    weekdays: [0, 1, 2, 3, 4, 5, 6],
    start: {
      kind: "fixed",
      time: "18:00",
      sun_event: null,
      offset_minutes: 0,
      clamp_min: null,
      clamp_max: null
    },
    end: {
      kind: "fixed",
      time: "22:00",
      sun_event: null,
      offset_minutes: 0,
      clamp_min: null,
      clamp_max: null
    },
    at: null,
    crosses_midnight: !1,
    pulse_seconds: 2,
    start_actions: [],
    end_actions: [],
    actions: [],
    start_conditions: [],
    start_condition_mode: "all",
    end_conditions: [],
    end_condition_mode: "all"
  };
}
function L(t) {
  return JSON.parse(JSON.stringify(t));
}
function Hs(t) {
  var e, i;
  return t.entry_type !== "window" || t.crosses_midnight || ((e = t.start) == null ? void 0 : e.kind) !== "fixed" || ((i = t.end) == null ? void 0 : i.kind) !== "fixed" || !t.start.time || !t.end.time ? !1 : t.start.time >= t.end.time;
}
let k = class extends P {
  constructor() {
    super(...arguments), this.schedule = null, this.existingGroups = [], this.availableAreas = [], this.readOnly = !1, this.draft = {}, this.sharedStartActions = [], this.sharedEndActions = [], this.sharedStartConditions = [], this.sharedStartConditionMode = "all", this.sharedEndConditions = [], this.sharedEndConditionMode = "all", this.tagsText = "", this.saving = !1, this.errorMsg = "", this.copiedId = "", this.customGroups = [], this.creatingGroup = !1, this.newGroupName = "", this.currentBinarySensorId = "", this.currentSwitchId = "", this.renameModalOpen = !1, this.discardModalOpen = !1, this.pendingEntityRename = !1, this.duplicating = !1, this.infoMsg = "", this.initialFingerprint = "";
  }
  willUpdate(t) {
    if (t.has("schedule")) {
      if (this.schedule) {
        const e = L(this.schedule);
        this.draft = e, this.tagsText = (e.tags || []).join(", "), this.currentBinarySensorId = e.binary_sensor_entity_id || "", this.currentSwitchId = e.switch_entity_id || "";
        const i = e.entries || [], s = i.find(
          (c) => c.start_actions && c.start_actions.length > 0 || c.actions && c.actions.length > 0
        ), a = i.find(
          (c) => c.entry_type === "window" && c.end_actions && c.end_actions.length > 0
        ), o = i.find(
          (c) => c.start_conditions && c.start_conditions.length > 0
        ), n = i.find(
          (c) => c.entry_type === "window" && c.end_conditions && c.end_conditions.length > 0
        );
        this.sharedStartActions = s ? L(
          s.entry_type === "window" ? s.start_actions : s.actions
        ) : [], this.sharedEndActions = a ? L(a.end_actions) : [], this.sharedStartConditions = o ? L(o.start_conditions || []) : [], this.sharedStartConditionMode = (o == null ? void 0 : o.start_condition_mode) || "all", this.sharedEndConditions = n ? L(n.end_conditions || []) : [], this.sharedEndConditionMode = (n == null ? void 0 : n.end_condition_mode) || "all";
      } else
        this.draft = {
          name: "",
          icon: "mdi:calendar-clock",
          enabled: !0,
          group: "",
          tags: [],
          area_id: null,
          entries: [Ne("window")],
          conditions: [],
          condition_mode: "all",
          condition_affects_binary_sensor: !1
        }, this.sharedStartActions = [], this.sharedEndActions = [], this.sharedStartConditions = [], this.sharedStartConditionMode = "all", this.sharedEndConditions = [], this.sharedEndConditionMode = "all", this.tagsText = "", this.currentBinarySensorId = "", this.currentSwitchId = "";
      this.customGroups = [], this.creatingGroup = !1, this.newGroupName = "", this.renameModalOpen = !1, this.discardModalOpen = !1, this.pendingEntityRename = !1, this.duplicating = !1, this.errorMsg = "", this.infoMsg = "", this.initialFingerprint = this._computeDraftFingerprint();
    }
  }
  _computeDraftFingerprint() {
    const t = (this.draft.entries || []).map((e) => ({
      id: e.id,
      entry_type: e.entry_type,
      label: e.label || "",
      weekdays: [...e.weekdays || []],
      start: e.start || null,
      end: e.end || null,
      at: e.at || null,
      crosses_midnight: !!e.crosses_midnight,
      pulse_seconds: e.pulse_seconds ?? 2
    }));
    return JSON.stringify({
      name: this.draft.name || "",
      icon: this.draft.icon || "mdi:calendar-clock",
      enabled: this.draft.enabled ?? !0,
      group: this.draft.group || "",
      tagsText: this.tagsText || "",
      area_id: this.draft.area_id || null,
      entries: t,
      sharedStartActions: this.sharedStartActions,
      sharedEndActions: this.sharedEndActions,
      sharedStartConditions: this.sharedStartConditions,
      sharedStartConditionMode: this.sharedStartConditionMode,
      sharedEndConditions: this.sharedEndConditions,
      sharedEndConditionMode: this.sharedEndConditionMode
    });
  }
  _hasNameEntityMismatch() {
    var s, a;
    const t = (this.draft.name || "").trim(), e = he(t);
    if (!e) return !1;
    const i = he((((s = this.schedule) == null ? void 0 : s.name) || "").trim());
    return ((a = this.schedule) == null ? void 0 : a.entities_match_name) === !0 && e === i ? !1 : !(Me(
      this.currentBinarySensorId,
      "binary_sensor",
      "active",
      t
    ) && Me(
      this.currentSwitchId,
      "switch",
      "enabled",
      t
    ));
  }
  _hasUnsavedChanges() {
    return this.pendingEntityRename && this._hasNameEntityMismatch() ? !0 : this._computeDraftFingerprint() !== this.initialFingerprint;
  }
  _close() {
    this.dispatchEvent(new CustomEvent("close", { bubbles: !0, composed: !0 }));
  }
  _requestClose() {
    if (!this.readOnly && this._hasUnsavedChanges()) {
      this.discardModalOpen = !0;
      return;
    }
    this._close();
  }
  _updateEntry(t, e) {
    const i = [...this.draft.entries || []];
    i[t] = { ...i[t], ...e }, this.draft = { ...this.draft, entries: i };
  }
  _toggleWeekday(t, e) {
    const i = (this.draft.entries || [])[t], s = new Set(i.weekdays);
    if (s.has(e)) {
      if (s.size === 1) return;
      s.delete(e);
    } else
      s.add(e);
    this._updateEntry(t, { weekdays: [...s].sort((a, o) => a - o) });
  }
  _setEntryType(t, e) {
    const i = (this.draft.entries || [])[t];
    if (i.entry_type === e) return;
    const s = Ne(e);
    this._updateEntry(t, {
      ...s,
      id: i.id,
      label: i.label,
      weekdays: i.weekdays
    });
  }
  _confirmNewGroup() {
    const t = this.newGroupName.trim();
    t && (this.customGroups.includes(t) || (this.customGroups = [...this.customGroups, t]), this.draft = { ...this.draft, group: t }, this.newGroupName = "", this.creatingGroup = !1);
  }
  async _save() {
    var n, c;
    if (this.readOnly || !this.api) return;
    const t = (this.draft.name || "").trim();
    if (!t) {
      this.errorMsg = "Please enter a schedule name.";
      return;
    }
    const e = this.draft.entries || [];
    if (e.length === 0) {
      this.errorMsg = "Add at least one time window or event.";
      return;
    }
    if ([...this.sharedStartActions, ...this.sharedEndActions].some(
      (r) => !r.service || !/^[a-z0-9_]+\.[a-z0-9_]+$/.test(r.service)
    )) {
      this.errorMsg = "Every added action must specify a valid service (formatted as domain.service).";
      return;
    }
    const s = e.map((r) => r.entry_type === "window" ? {
      ...r,
      start_actions: L(this.sharedStartActions),
      end_actions: L(this.sharedEndActions),
      actions: [],
      start_conditions: L(this.sharedStartConditions),
      start_condition_mode: this.sharedStartConditionMode,
      end_conditions: L(this.sharedEndConditions),
      end_condition_mode: this.sharedEndConditionMode
    } : {
      ...r,
      actions: L(this.sharedStartActions),
      start_actions: [],
      end_actions: [],
      start_conditions: L(this.sharedStartConditions),
      start_condition_mode: this.sharedStartConditionMode,
      end_conditions: [],
      end_condition_mode: "all"
    }), a = this.tagsText.split(",").map((r) => r.trim()).filter(Boolean), o = {
      name: t,
      icon: this.draft.icon || "mdi:calendar-clock",
      enabled: this.draft.enabled ?? !0,
      group: (this.draft.group || "").trim(),
      tags: a,
      area_id: this.draft.area_id || null,
      entries: s,
      conditions: [],
      condition_mode: "all",
      condition_affects_binary_sensor: !1
    };
    this.saving = !0, this.errorMsg = "", this.infoMsg = "";
    try {
      let r = (n = this.schedule) != null && n.id ? await this.api.updateSchedule(this.schedule.id, o) : await this.api.createSchedule(o);
      if ((c = this.schedule) != null && c.id && this.pendingEntityRename && this._hasNameEntityMismatch()) {
        const d = await this.api.renameEntities(this.schedule.id, t);
        d.snapshot && (r = d.snapshot);
      }
      this.dispatchEvent(
        new CustomEvent("saved", { detail: r, bubbles: !0, composed: !0 })
      ), this._close();
    } catch (r) {
      this.errorMsg = J(r);
    } finally {
      this.saving = !1;
    }
  }
  async _copyText(t) {
    await Et(t) && (this.copiedId = t, setTimeout(() => this.copiedId = "", 1500));
  }
  _confirmRenameEntities() {
    var e;
    if (this.readOnly || !((e = this.schedule) != null && e.id)) return;
    if (!(this.draft.name || "").trim()) {
      this.errorMsg = "Please enter a schedule name before renaming entities.", this.renameModalOpen = !1;
      return;
    }
    this.errorMsg = "", this.pendingEntityRename = !0, this.renameModalOpen = !1;
  }
  async _duplicate() {
    var e;
    if (this.readOnly || !this.api || !((e = this.schedule) != null && e.id) || this.duplicating) return;
    const t = L(this.schedule);
    delete t.id, delete t.runtime, delete t.binary_sensor_entity_id, delete t.switch_entity_id, t.name = `${t.name} (Copy)`, this.duplicating = !0, this.errorMsg = "", this.infoMsg = "";
    try {
      const i = await this.api.createSchedule(t);
      this.dispatchEvent(
        new CustomEvent("snapshot-updated", {
          detail: i,
          bubbles: !0,
          composed: !0
        })
      ), this._hasUnsavedChanges() ? this.infoMsg = `Duplicated as "${t.name}". You still have unsaved changes here — click Save Schedule to keep them.` : this._close();
    } catch (i) {
      this.errorMsg = J(i);
    } finally {
      this.duplicating = !1;
    }
  }
  render() {
    var n, c;
    const t = this.draft.entries || [], e = t.some((r) => r.entry_type === "window"), i = this.availableAreas.length ? this.availableAreas : Object.values(((n = this.hass) == null ? void 0 : n.areas) || {}).sort(
      (r, d) => r.name.localeCompare(d.name)
    ), s = [
      .../* @__PURE__ */ new Set([
        ...this.existingGroups,
        ...this.customGroups,
        ...this.draft.group ? [this.draft.group] : []
      ])
    ].filter(Boolean).sort((r, d) => r.localeCompare(d)), a = this.draft.group || "", o = this.draft.area_id || "";
    return l`
      <div class="backdrop" @click=${(r) => r.target === r.currentTarget && this._requestClose()}>
        <div class="drawer" role="dialog" aria-label="Schedule Editor">
          <div class="drawer-header">
            <div style="display:flex; align-items:center; gap:8px;">
              ${x(this.draft.icon || "mdi:calendar-clock", 22)}
              <strong style="font-size:16px;">
                ${this.schedule ? "Edit Schedule" : "Create Schedule"}
              </strong>
            </div>
            <button type="button" class="btn btn-icon" @click=${this._requestClose}>
              ${x("mdi:close", 18)}
            </button>
          </div>

          <div class="drawer-body">
            ${this.errorMsg ? l`<div class="error-banner">${this.errorMsg}</div>` : ""}
            ${this.infoMsg ? l`<div class="info-banner">${this.infoMsg}</div>` : ""}

            <div class="row-2">
              <div>
                <label class="field-label">Schedule Name</label>
                <input
                  class="input"
                  placeholder="e.g. Evening Living Room"
                  .value=${this.draft.name || ""}
                  ?disabled=${this.readOnly}
                  @input=${(r) => this.draft = { ...this.draft, name: r.target.value }}
                />
              </div>
              <div>
                <label class="field-label">Icon</label>
                <cs-icon-picker
                  .hass=${this.hass}
                  .value=${this.draft.icon || "mdi:calendar-clock"}
                  .disabled=${this.readOnly}
                  @value-changed=${(r) => this.draft = { ...this.draft, icon: r.detail }}
                ></cs-icon-picker>
              </div>
            </div>

            <div class="row-2">
              <div>
                <label class="field-label">Group</label>
                ${this.creatingGroup ? l`
                      <div class="inline-row">
                        <input
                          class="input"
                          placeholder="New group name..."
                          .value=${this.newGroupName}
                          @input=${(r) => this.newGroupName = r.target.value}
                          @keydown=${(r) => {
      r.key === "Enter" ? (r.preventDefault(), this._confirmNewGroup()) : r.key === "Escape" && (this.creatingGroup = !1);
    }}
                        />
                        <button
                          type="button"
                          class="btn btn-primary btn-sm"
                          @click=${this._confirmNewGroup}
                        >
                          Add
                        </button>
                        <button
                          type="button"
                          class="btn btn-sm"
                          @click=${() => this.creatingGroup = !1}
                        >
                          Cancel
                        </button>
                      </div>
                    ` : l`
                      <div class="inline-row">
                        <select
                          class="select"
                          .value=${a}
                          ?disabled=${this.readOnly}
                          @change=${(r) => {
      const d = r.target.value;
      this.draft = { ...this.draft, group: d };
    }}
                        >
                          <option value="" ?selected=${a === ""}>No group</option>
                          ${s.map(
      (r) => l`<option value=${r} ?selected=${a === r}>${r}</option>`
    )}
                        </select>
                        ${this.readOnly ? "" : l`
                              <button
                                type="button"
                                class="btn btn-sm"
                                title="Create new group"
                                @click=${() => this.creatingGroup = !0}
                              >
                                + New
                              </button>
                            `}
                      </div>
                    `}
              </div>

              <div>
                <label class="field-label">Tags (comma separated)</label>
                <input
                  class="input"
                  placeholder="evening, lights, weekday"
                  .value=${this.tagsText}
                  ?disabled=${this.readOnly}
                  @input=${(r) => this.tagsText = r.target.value}
                />
              </div>
            </div>

            <div>
              <label class="field-label">Area</label>
              <cs-area-picker
                .hass=${this.hass}
                .value=${o}
                .areas=${i}
                .disabled=${this.readOnly}
                @value-changed=${(r) => this.draft = {
      ...this.draft,
      area_id: r.detail || null
    }}
              ></cs-area-picker>
            </div>

            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
              <strong style="font-size:14px;">Time Windows & Events (${t.length})</strong>
              ${this.readOnly ? "" : l`
                    <div style="display:flex; gap:6px;">
                      <button
                        type="button"
                        class="btn btn-sm"
                        @click=${() => this.draft = {
      ...this.draft,
      entries: [...t, Ne("window")]
    }}
                      >
                        + Time Window
                      </button>
                      <button
                        type="button"
                        class="btn btn-sm"
                        @click=${() => this.draft = {
      ...this.draft,
      entries: [...t, Ne("point")]
    }}
                      >
                        + Point Event
                      </button>
                    </div>
                  `}
            </div>

            ${t.map(
      (r, d) => l`
                <div class="entry-box">
                  <div class="entry-head">
                    <div class="entry-head-fields">
                      <select
                        class="select"
                        style="width:auto;"
                        .value=${r.entry_type}
                        ?disabled=${this.readOnly}
                        @change=${(p) => this._setEntryType(
        d,
        p.target.value
      )}
                      >
                        <option value="window" ?selected=${r.entry_type === "window"}>
                          Time Window (Start → End)
                        </option>
                        <option value="point" ?selected=${r.entry_type === "point"}>
                          Single-Point Event (At Time)
                        </option>
                      </select>
                      <input
                        class="input"
                        style="max-width:200px;"
                        placeholder="Optional label"
                        .value=${r.label}
                        ?disabled=${this.readOnly}
                        @input=${(p) => this._updateEntry(d, {
        label: p.target.value
      })}
                      />
                    </div>
                    ${t.length > 1 && !this.readOnly ? l`
                          <button
                            type="button"
                            class="btn btn-icon btn-sm btn-danger"
                            @click=${() => this.draft = {
        ...this.draft,
        entries: t.filter((p, u) => u !== d)
      }}
                          >
                            ${x("mdi:delete", 14)}
                          </button>
                        ` : ""}
                  </div>

                  <div class="day-pills">
                    ${is.map(
        (p, u) => l`
                        <button
                          type="button"
                          class="day-btn ${r.weekdays.includes(u) ? "active" : ""}"
                          ?disabled=${this.readOnly}
                          @click=${() => this._toggleWeekday(d, u)}
                        >
                          ${p}
                        </button>
                      `
      )}
                    ${this.readOnly ? "" : l`
                          <button
                            type="button"
                            class="btn btn-sm"
                            @click=${() => this._updateEntry(d, { weekdays: [0, 1, 2, 3, 4, 5, 6] })}
                          >
                            All
                          </button>
                          <button
                            type="button"
                            class="btn btn-sm"
                            @click=${() => this._updateEntry(d, { weekdays: [0, 1, 2, 3, 4] })}
                          >
                            Weekdays
                          </button>
                          <button
                            type="button"
                            class="btn btn-sm"
                            @click=${() => this._updateEntry(d, { weekdays: [5, 6] })}
                          >
                            Weekends
                          </button>
                        `}
                  </div>

                  ${r.entry_type === "window" ? l`
                        <div class="row-2">
                          <cs-time-spec-picker
                            label="Start Time"
                            .value=${r.start}
                            .weekdays=${r.weekdays}
                            .api=${this.api}
                            .disabled=${this.readOnly}
                            @value-changed=${(p) => this._updateEntry(d, { start: p.detail })}
                          ></cs-time-spec-picker>

                          <cs-time-spec-picker
                            label="End Time"
                            .value=${r.end}
                            .weekdays=${r.weekdays}
                            .api=${this.api}
                            .disabled=${this.readOnly}
                            @value-changed=${(p) => this._updateEntry(d, { end: p.detail })}
                          ></cs-time-spec-picker>
                        </div>

                        <label style="display:flex; align-items:center; gap:8px; font-size:12px;">
                          <input
                            type="checkbox"
                            .checked=${r.crosses_midnight}
                            ?disabled=${this.readOnly}
                            @change=${(p) => this._updateEntry(d, {
        crosses_midnight: p.target.checked
      })}
                          />
                          <span>End time is on the next day (crosses midnight)</span>
                        </label>

                        ${Hs(r) ? l`
                              <div class="warn-note">
                                End time is earlier than Start time. Enable "crosses midnight" if this window runs overnight.
                              </div>
                            ` : ""}
                      ` : l`
                        <cs-time-spec-picker
                          label="Trigger At"
                          .value=${r.at}
                          .weekdays=${r.weekdays}
                          .api=${this.api}
                          .disabled=${this.readOnly}
                          @value-changed=${(p) => this._updateEntry(d, { at: p.detail })}
                        ></cs-time-spec-picker>

                        <div style="display:flex; align-items:center; gap:8px; font-size:12px;">
                          <span>Binary sensor pulse duration (seconds):</span>
                          <input
                            class="input"
                            type="number"
                            min="1"
                            max="60"
                            style="width:70px;"
                            .value=${String(r.pulse_seconds ?? 2)}
                            ?disabled=${this.readOnly}
                            @change=${(p) => this._updateEntry(d, {
        pulse_seconds: Number(p.target.value) || 2
      })}
                          />
                        </div>
                      `}
                </div>
              `
    )}

            <div class="shared-section">
              <div class="section-heading">
                <strong style="font-size:14px;">Actions & Conditions</strong>
                ${t.length > 1 ? l`<span class="section-subtitle">
                      Shared across all ${t.length} time periods/events above
                    </span>` : ""}
              </div>

              <cs-action-builder
                title=${e ? "Start Actions" : "Actions"}
                subtitle=${e ? "Runs when any time window starts (and on point events)" : "Runs at each scheduled event"}
                .actions=${this.sharedStartActions}
                .hass=${this.hass}
                .api=${this.api}
                .disabled=${this.readOnly}
                @actions-changed=${(r) => this.sharedStartActions = r.detail}
              ></cs-action-builder>

              <cs-condition-builder
                title=${e ? "Start Conditions" : "Conditions"}
                .collapsible=${!0}
                .showBinarySensorOption=${!1}
                .conditions=${this.sharedStartConditions}
                .mode=${this.sharedStartConditionMode}
                .hass=${this.hass}
                .disabled=${this.readOnly}
                @conditions-changed=${(r) => {
      this.sharedStartConditions = r.detail.conditions, this.sharedStartConditionMode = r.detail.mode;
    }}
              ></cs-condition-builder>

              ${e ? l`
                    <cs-action-builder
                      title="End Actions"
                      subtitle="Optional · runs when a time window ends"
                      .actions=${this.sharedEndActions}
                      .oppositeSourceActions=${this.sharedStartActions}
                      .hass=${this.hass}
                      .api=${this.api}
                      .disabled=${this.readOnly}
                      @actions-changed=${(r) => this.sharedEndActions = r.detail}
                    ></cs-action-builder>

                    <cs-condition-builder
                      title="End Conditions"
                      .collapsible=${!0}
                      .showBinarySensorOption=${!1}
                      .conditions=${this.sharedEndConditions}
                      .mode=${this.sharedEndConditionMode}
                      .hass=${this.hass}
                      .disabled=${this.readOnly}
                      @conditions-changed=${(r) => {
      this.sharedEndConditions = r.detail.conditions, this.sharedEndConditionMode = r.detail.mode;
    }}
                    ></cs-condition-builder>
                  ` : ""}
            </div>

            ${this.currentBinarySensorId || this.currentSwitchId ? (() => {
      var v;
      const r = (this.draft.name || "").trim(), d = he(r), p = d ? `binary_sensor.${d}_active` : "", u = d ? `switch.${d}_enabled` : "", h = this._hasNameEntityMismatch(), b = h && !Me(
        this.currentBinarySensorId,
        "binary_sensor",
        "active",
        r
      ), y = h && !Me(
        this.currentSwitchId,
        "switch",
        "enabled",
        r
      ), $ = this.pendingEntityRename && h;
      return l`
                    <div class="entity-strip">
                      <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                        <strong>Automation Entities</strong>
                        ${!this.readOnly && ((v = this.schedule) != null && v.id) && h ? $ ? l`
                                <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                                  <span class="pill-pending">Will rename on Save</span>
                                  <button
                                    type="button"
                                    class="btn btn-sm"
                                    @click=${() => this.pendingEntityRename = !1}
                                  >
                                    Undo
                                  </button>
                                </div>
                              ` : l`
                                <button
                                  type="button"
                                  class="btn btn-sm"
                                  @click=${() => this.renameModalOpen = !0}
                                >
                                  Rename Entities to Match Name
                                </button>
                              ` : ""}
                      </div>
                      ${this.currentBinarySensorId ? l`
                            <div class="entity-row">
                              <div>
                                <code>${this.currentBinarySensorId}</code>
                                ${$ && p && b ? l`<div class="entity-rename-target">→ <code>${p}</code></div>` : ""}
                              </div>
                              <button
                                type="button"
                                class="btn btn-sm"
                                @click=${() => this._copyText(this.currentBinarySensorId)}
                              >
                                ${this.copiedId === this.currentBinarySensorId ? "Copied!" : "Copy"}
                              </button>
                            </div>
                          ` : ""}
                      ${this.currentSwitchId ? l`
                            <div class="entity-row">
                              <div>
                                <code>${this.currentSwitchId}</code>
                                ${$ && u && y ? l`<div class="entity-rename-target">→ <code>${u}</code></div>` : ""}
                              </div>
                              <button
                                type="button"
                                class="btn btn-sm"
                                @click=${() => this._copyText(this.currentSwitchId)}
                              >
                                ${this.copiedId === this.currentSwitchId ? "Copied!" : "Copy"}
                              </button>
                            </div>
                          ` : ""}
                    </div>
                  `;
    })() : ""}
          </div>

          <div class="drawer-footer">
            ${(c = this.schedule) != null && c.id && !this.readOnly ? l`
                  <button
                    type="button"
                    class="btn"
                    ?disabled=${this.duplicating || this.saving}
                    @click=${this._duplicate}
                  >
                    ${x("mdi:content-copy", 15)}
                    ${this.duplicating ? "Duplicating..." : "Duplicate"}
                  </button>
                ` : l`<span></span>`}
            <div class="footer-right">
              <button type="button" class="btn" @click=${this._requestClose}>Cancel</button>
              ${this.readOnly ? "" : l`
                    <button
                      type="button"
                      class="btn btn-primary"
                      ?disabled=${this.saving || this.duplicating}
                      @click=${this._save}
                    >
                      ${this.saving ? "Saving..." : "Save Schedule"}
                    </button>
                  `}
            </div>
          </div>
        </div>
      </div>

      ${this.renameModalOpen ? (() => {
      const r = he((this.draft.name || "").trim()), d = r ? `binary_sensor.${r}_active` : this.currentBinarySensorId, p = r ? `switch.${r}_enabled` : this.currentSwitchId;
      return l`
              <div
                class="rename-modal-backdrop"
                @click=${(u) => u.target === u.currentTarget && (this.renameModalOpen = !1)}
              >
                <div class="rename-modal" role="dialog" aria-label="Rename Entity IDs Warning">
                  <strong style="font-size:16px;">Rename Automation Entities?</strong>
                  <div class="warn-note">
                    <strong>Warning:</strong> Changing the <code>binary_sensor</code> and <code>switch</code> entity IDs will break any existing Home Assistant automations, scripts, or dashboard cards that reference the old names until you update them. This change takes effect when you click <strong>Save Schedule</strong> (cancelling will leave entity IDs unchanged).
                  </div>

                  <div class="rename-preview">
                    ${this.currentBinarySensorId ? l`
                          <div>
                            <span style="color:var(--cs-text-muted);">Binary Sensor:</span><br />
                            <code>${this.currentBinarySensorId}</code> → <code>${d}</code>
                          </div>
                        ` : ""}
                    ${this.currentSwitchId ? l`
                          <div>
                            <span style="color:var(--cs-text-muted);">Switch:</span><br />
                            <code>${this.currentSwitchId}</code> → <code>${p}</code>
                          </div>
                        ` : ""}
                  </div>

                  <div style="display:flex; justify-content:flex-end; gap:8px;">
                    <button
                      type="button"
                      class="btn"
                      @click=${() => this.renameModalOpen = !1}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      class="btn btn-warn-solid"
                      @click=${this._confirmRenameEntities}
                    >
                      Rename on Save
                    </button>
                  </div>
                </div>
              </div>
            `;
    })() : ""}

      ${this.discardModalOpen ? l`
            <div
              class="rename-modal-backdrop"
              @click=${(r) => r.target === r.currentTarget && (this.discardModalOpen = !1)}
            >
              <div class="rename-modal" role="dialog" aria-label="Discard Unsaved Changes">
                <strong style="font-size:16px;">Discard unsaved changes?</strong>
                <div style="font-size:13px; color:var(--cs-text-muted); line-height:1.45;">
                  You have unsaved changes to this schedule. Closing now will discard them.
                </div>
                <div style="display:flex; justify-content:flex-end; gap:8px;">
                  <button
                    type="button"
                    class="btn"
                    @click=${() => this.discardModalOpen = !1}
                  >
                    Keep Editing
                  </button>
                  <button
                    type="button"
                    class="btn btn-danger-solid"
                    @click=${() => {
      this.discardModalOpen = !1, this._close();
    }}
                  >
                    Discard Changes
                  </button>
                </div>
              </div>
            </div>
          ` : ""}
    `;
  }
};
k.styles = [
  G,
  I`
      .backdrop {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.52);
        z-index: 90;
        display: flex;
        justify-content: flex-end;
      }
      .drawer {
        width: min(700px, 100vw);
        height: 100dvh;
        max-height: 100%;
        background: var(--cs-card);
        color: var(--cs-text);
        display: flex;
        flex-direction: column;
        box-shadow: -6px 0 30px rgba(0, 0, 0, 0.25);
      }
      .drawer-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 14px 18px;
        border-bottom: 1px solid var(--cs-divider);
      }
      .drawer-body {
        flex: 1;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        overscroll-behavior: contain;
        padding: 16px 18px 120px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .drawer-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 12px 18px calc(12px + env(safe-area-inset-bottom, 0px));
        border-top: 1px solid var(--cs-divider);
        background: var(--cs-card);
      }
      .row-2 {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 10px;
      }
      .inline-row {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .entry-box {
        border: 1px solid var(--cs-divider);
        border-radius: 12px;
        padding: 12px;
        background: color-mix(in srgb, var(--cs-surface) 45%, var(--cs-card));
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .entry-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .entry-head-fields {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        flex: 1;
        min-width: 0;
      }
      .day-pills {
        display: flex;
        align-items: center;
        gap: 5px;
        flex-wrap: wrap;
      }
      .day-btn {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        border: 1px solid var(--cs-divider);
        background: var(--cs-card);
        color: var(--cs-text-muted);
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        font-family: inherit;
      }
      .day-btn.active {
        background: var(--cs-primary);
        border-color: var(--cs-primary);
        color: #fff;
      }
      .shared-section {
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding-top: 4px;
      }
      .section-heading {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .section-subtitle {
        font-size: 12px;
        color: var(--cs-text-muted);
      }
      .warn-note {
        padding: 7px 10px;
        border-radius: 8px;
        background: color-mix(in srgb, var(--cs-warning) 14%, transparent);
        color: var(--cs-warning);
        font-size: 12px;
      }
      .entity-strip {
        background: var(--cs-bg);
        border: 1px solid var(--cs-divider);
        border-radius: 10px;
        padding: 10px 12px;
        font-size: 12px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .entity-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .error-banner {
        padding: 8px 12px;
        border-radius: 8px;
        background: color-mix(in srgb, var(--cs-error) 14%, transparent);
        color: var(--cs-error);
        font-size: 13px;
      }
      .info-banner {
        padding: 8px 12px;
        border-radius: 8px;
        background: color-mix(in srgb, var(--cs-success) 14%, transparent);
        color: var(--cs-success);
        font-size: 13px;
      }
      .footer-right {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-left: auto;
      }
      .pill-pending {
        display: inline-flex;
        align-items: center;
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 600;
        background: color-mix(in srgb, var(--cs-warning) 18%, transparent);
        color: var(--cs-warning);
      }
      .entity-rename-target {
        font-size: 11px;
        color: var(--cs-warning);
      }
      .rename-modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.58);
        z-index: 110;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .rename-modal {
        width: min(470px, 100%);
        background: var(--cs-card);
        border: 1px solid var(--cs-divider);
        border-radius: 14px;
        padding: 18px;
        display: flex;
        flex-direction: column;
        gap: 12px;
        box-shadow: 0 12px 36px rgba(0, 0, 0, 0.32);
      }
      .rename-preview {
        background: var(--cs-bg);
        border: 1px solid var(--cs-divider);
        border-radius: 8px;
        padding: 10px 12px;
        font-size: 12px;
        display: flex;
        flex-direction: column;
        gap: 6px;
        word-break: break-all;
      }
      .btn-warn-solid {
        background: var(--cs-warning);
        color: #111827;
        border-color: var(--cs-warning);
        font-weight: 600;
      }
      .btn-warn-solid:hover:not(:disabled) {
        background: var(--cs-warning);
        filter: brightness(1.06);
      }
      .btn-danger-solid {
        background: var(--cs-error);
        color: #ffffff;
        border-color: var(--cs-error);
        font-weight: 600;
      }
      .btn-danger-solid:hover:not(:disabled) {
        background: var(--cs-error);
        filter: brightness(1.08);
      }
      @media (max-width: 640px), (pointer: coarse) {
        .day-btn {
          width: 38px;
          height: 38px;
          touch-action: manipulation;
        }
      }
      @media (max-width: 640px) {
        .drawer {
          width: 100vw;
        }
        .drawer-body {
          padding: 12px 12px 120px;
        }
        .row-2 {
          grid-template-columns: 1fr;
        }
        .entry-head-fields > * {
          flex: 1 1 100%;
        }
      }
    `
];
A([
  f({ attribute: !1 })
], k.prototype, "schedule", 2);
A([
  f({ type: Array })
], k.prototype, "existingGroups", 2);
A([
  f({ type: Array })
], k.prototype, "availableAreas", 2);
A([
  f({ attribute: !1 })
], k.prototype, "hass", 2);
A([
  f({ attribute: !1 })
], k.prototype, "api", 2);
A([
  f({ type: Boolean })
], k.prototype, "readOnly", 2);
A([
  m()
], k.prototype, "draft", 2);
A([
  m()
], k.prototype, "sharedStartActions", 2);
A([
  m()
], k.prototype, "sharedEndActions", 2);
A([
  m()
], k.prototype, "sharedStartConditions", 2);
A([
  m()
], k.prototype, "sharedStartConditionMode", 2);
A([
  m()
], k.prototype, "sharedEndConditions", 2);
A([
  m()
], k.prototype, "sharedEndConditionMode", 2);
A([
  m()
], k.prototype, "tagsText", 2);
A([
  m()
], k.prototype, "saving", 2);
A([
  m()
], k.prototype, "errorMsg", 2);
A([
  m()
], k.prototype, "copiedId", 2);
A([
  m()
], k.prototype, "customGroups", 2);
A([
  m()
], k.prototype, "creatingGroup", 2);
A([
  m()
], k.prototype, "newGroupName", 2);
A([
  m()
], k.prototype, "currentBinarySensorId", 2);
A([
  m()
], k.prototype, "currentSwitchId", 2);
A([
  m()
], k.prototype, "renameModalOpen", 2);
A([
  m()
], k.prototype, "discardModalOpen", 2);
A([
  m()
], k.prototype, "pendingEntityRename", 2);
A([
  m()
], k.prototype, "duplicating", 2);
A([
  m()
], k.prototype, "infoMsg", 2);
k = A([
  Z("cs-schedule-editor")
], k);
var Ls = Object.defineProperty, Rs = Object.getOwnPropertyDescriptor, ce = (t, e, i, s) => {
  for (var a = s > 1 ? void 0 : s ? Rs(e, i) : e, o = t.length - 1, n; o >= 0; o--)
    (n = t[o]) && (a = (s ? n(e, i, a) : n(a)) || a);
  return s && a && Ls(e, i, a), a;
};
const Bs = [0, 3, 6, 9, 12, 15, 18, 21, 24];
let F = class extends P {
  constructor() {
    super(...arguments), this.schedules = [], this.solarWeek = [], this.nowIso = "", this.mode = "daily", this.selectedWeekday = 0;
  }
  connectedCallback() {
    super.connectedCallback();
    const e = (this.nowIso ? new Date(this.nowIso) : /* @__PURE__ */ new Date()).getDay();
    this.selectedWeekday = (e + 6) % 7;
  }
  _buildSolarGradient(t) {
    if (!t)
      return "linear-gradient(90deg, rgba(15,23,42,0.12), rgba(56,189,248,0.08) 50%, rgba(15,23,42,0.12))";
    const e = (n, c) => {
      const r = xe(t.events[n]);
      return r === null ? c : Math.round(r / 1440 * 1e3) / 10;
    }, i = e("dawn", 25), s = e("sunrise", 28), a = e("sunset", 74), o = e("dusk", 77);
    return `linear-gradient(90deg,
      rgba(15, 23, 42, 0.16) 0%,
      rgba(15, 23, 42, 0.16) ${i}%,
      rgba(251, 146, 60, 0.16) ${s}%,
      rgba(56, 189, 248, 0.08) ${Math.min(50, (s + a) / 2)}%,
      rgba(251, 146, 60, 0.16) ${a}%,
      rgba(15, 23, 42, 0.16) ${o}%,
      rgba(15, 23, 42, 0.16) 100%)`;
  }
  _buildResolvedMap() {
    var e;
    const t = /* @__PURE__ */ new Map();
    for (const i of this.schedules)
      for (const s of ((e = i.runtime) == null ? void 0 : e.resolved_entries) || [])
        t.set(`${i.id}:${s.entry_id}`, s);
    return t;
  }
  _edit(t) {
    this.dispatchEvent(
      new CustomEvent("edit-schedule", { detail: t, bubbles: !0, composed: !0 })
    );
  }
  render() {
    const t = this._buildResolvedMap(), e = xe(this.nowIso), i = this.mode === "daily" ? this.solarWeek[this.selectedWeekday] || this.solarToday : this.solarToday, s = this._buildSolarGradient(i);
    return l`
      <div class="wrap">
        <div class="toolbar">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <div class="seg">
              <button
                type="button"
                class=${this.mode === "daily" ? "active" : ""}
                @click=${() => this.mode = "daily"}
              >
                Daily
              </button>
              <button
                type="button"
                class=${this.mode === "weekly" ? "active" : ""}
                @click=${() => this.mode = "weekly"}
              >
                Weekly
              </button>
            </div>

            ${this.mode === "daily" ? l`
                  <div class="seg">
                    ${Ue.map(
      (a, o) => l`
                        <button
                          type="button"
                          class=${this.selectedWeekday === o ? "active" : ""}
                          @click=${() => this.selectedWeekday = o}
                        >
                          ${a}
                        </button>
                      `
    )}
                  </div>
                ` : ""}
          </div>

          ${i ? l`
                <div class="solar-legend">
                  <span>🌅 Sunrise ${X(i.events.sunrise)}</span>
                  <span>🌇 Sunset ${X(i.events.sunset)}</span>
                  <span>🌆 Dusk ${X(i.events.dusk)}</span>
                </div>
              ` : ""}
        </div>

        <div class="timeline-scroll">
          <div class="timeline-inner">
            <div class="axis-row">
              ${Bs.map(
      (a) => l`
                  <span class="axis-tick" style="left:${a / 24 * 100}%">
                    ${String(a).padStart(2, "0")}:00
                  </span>
                `
    )}
            </div>

            ${this.mode === "daily" ? this._renderDaily(t, s, e) : this._renderWeekly(t, e)}
          </div>
        </div>
      </div>
    `;
  }
  _renderDaily(t, e, i) {
    const s = vt(
      this.schedules,
      this.selectedWeekday,
      t
    );
    return this.schedules.length === 0 ? l`<p style="color:var(--cs-text-muted); font-size:13px; padding:16px 0;">
        No schedules yet. Create one to see it plotted on the timeline.
      </p>` : l`
      <div>
        ${this.schedules.map((a) => {
      const o = s.filter((n) => n.schedule.id === a.id);
      return l`
            <div class="track-row">
              <div class="row-label" title=${a.name}>
                ${x(a.icon || "mdi:calendar-clock", 16)}
                <span>${a.name}</span>
              </div>
              <div class="track" style="background:${e}">
                ${i !== null ? l`<div class="now-line" style="left:${i / 1440 * 100}%"></div>` : ""}
                ${o.map(
        (n) => n.isPoint ? l`
                        <div
                          class="point-pin ${a.enabled ? "" : "disabled"}"
                          style="left:${n.startMin / 1440 * 100}%"
                          title="${a.name}: ${n.startLabel}"
                          @click=${() => this._edit(a)}
                        >
                          ${n.hasSunStart ? x("mdi:weather-sunset", 12) : ""}
                          <span>${n.startLabel}</span>
                        </div>
                      ` : l`
                        <div
                          class="bar ${n.hasSunStart || n.hasSunEnd ? "sun-anchored" : ""} ${a.enabled ? "" : "disabled"}"
                          style="left:${n.startMin / 1440 * 100}%; width:${Math.max(2, (n.endMin - n.startMin) / 1440 * 100)}%"
                          title="${a.name}: ${n.startLabel} → ${n.endLabel}"
                          @click=${() => this._edit(a)}
                        >
                          ${n.hasSunStart || n.hasSunEnd ? x("mdi:weather-sunset", 12) : ""}
                          <span>${n.startLabel} → ${n.endLabel}</span>
                        </div>
                      `
      )}
              </div>
            </div>
          `;
    })}
      </div>
    `;
  }
  _renderWeekly(t, e) {
    return l`
      <div class="weekly-grid">
        ${Ue.map((i, s) => {
      const a = vt(
        this.schedules,
        s,
        t
      ), o = this.solarWeek[s] || this.solarToday;
      return l`
            <div class="track-row">
              <div class="row-label">
                <strong>${i}</strong>
                <span style="font-size:11px; color:var(--cs-text-muted);">
                  (${a.length})
                </span>
              </div>
              <div class="track" style="background:${this._buildSolarGradient(o)}">
                ${e !== null && s === this.selectedWeekday ? l`<div class="now-line" style="left:${e / 1440 * 100}%"></div>` : ""}
                ${a.map(
        (n) => n.isPoint ? l`
                        <div
                          class="point-pin ${n.schedule.enabled ? "" : "disabled"}"
                          style="left:${n.startMin / 1440 * 100}%"
                          title="${n.schedule.name}: ${n.startLabel}"
                          @click=${() => this._edit(n.schedule)}
                        >
                          <span>${n.schedule.name} (${n.startLabel})</span>
                        </div>
                      ` : l`
                        <div
                          class="bar ${n.hasSunStart || n.hasSunEnd ? "sun-anchored" : ""} ${n.schedule.enabled ? "" : "disabled"}"
                          style="left:${n.startMin / 1440 * 100}%; width:${Math.max(2, (n.endMin - n.startMin) / 1440 * 100)}%"
                          title="${n.schedule.name}: ${n.startLabel} → ${n.endLabel}"
                          @click=${() => this._edit(n.schedule)}
                        >
                          ${n.schedule.name} · ${n.startLabel}
                        </div>
                      `
      )}
              </div>
            </div>
          `;
    })}
      </div>
    `;
  }
};
F.styles = [
  G,
  I`
      .wrap {
        background: var(--cs-card);
        border: 1px solid var(--cs-divider);
        border-radius: var(--cs-radius);
        box-shadow: var(--cs-shadow);
        padding: 14px 16px;
      }
      .toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
        margin-bottom: 14px;
      }
      .seg {
        display: inline-flex;
        border: 1px solid var(--cs-divider);
        border-radius: 8px;
        overflow: hidden;
      }
      .seg button {
        border: none;
        background: transparent;
        color: var(--cs-text-muted);
        padding: 6px 12px;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        font-family: inherit;
      }
      .seg button.active {
        background: var(--cs-primary);
        color: #fff;
      }
      .solar-legend {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
        font-size: 12px;
        color: var(--cs-text-muted);
      }
      .axis-row {
        position: relative;
        height: 24px;
        margin-left: 165px;
        border-bottom: 1px solid var(--cs-divider);
      }
      .axis-tick {
        position: absolute;
        transform: translateX(-50%);
        font-size: 11px;
        color: var(--cs-text-muted);
      }
      .track-row {
        display: flex;
        align-items: center;
        min-height: 44px;
        border-bottom: 1px solid var(--cs-divider);
      }
      .row-label {
        width: 165px;
        flex-shrink: 0;
        padding-right: 10px;
        font-size: 13px;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 6px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .track {
        position: relative;
        flex: 1;
        height: 34px;
        border-radius: 8px;
        overflow: hidden;
      }
      .now-line {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 2px;
        background: var(--cs-error);
        z-index: 4;
        pointer-events: none;
      }
      .bar {
        position: absolute;
        top: 5px;
        height: 24px;
        border-radius: 6px;
        background: color-mix(in srgb, var(--cs-primary) 82%, transparent);
        color: #fff;
        font-size: 11px;
        font-weight: 500;
        padding: 0 7px;
        display: flex;
        align-items: center;
        gap: 4px;
        cursor: pointer;
        overflow: hidden;
        white-space: nowrap;
        z-index: 2;
        border: 1px solid color-mix(in srgb, var(--cs-primary) 95%, #000);
      }
      .bar.sun-anchored {
        background: linear-gradient(
          90deg,
          color-mix(in srgb, var(--cs-accent) 90%, #e65100),
          var(--cs-primary)
        );
      }
      .bar.disabled {
        opacity: 0.4;
      }
      .point-pin {
        position: absolute;
        top: 5px;
        transform: translateX(-50%);
        height: 24px;
        padding: 0 7px;
        border-radius: 999px;
        background: var(--cs-accent);
        color: #fff;
        font-size: 11px;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 4px;
        cursor: pointer;
        z-index: 3;
        white-space: nowrap;
      }
      .point-pin::before {
        content: "";
        position: absolute;
        left: 50%;
        top: -5px;
        bottom: -5px;
        width: 2px;
        transform: translateX(-50%);
        background: var(--cs-accent);
        border-radius: 2px;
        pointer-events: none;
        z-index: 0;
      }
      .point-pin::after {
        content: "";
        position: absolute;
        left: 50%;
        top: 1px;
        bottom: 1px;
        width: 2px;
        transform: translateX(-50%);
        background: rgba(255, 255, 255, 0.35);
        pointer-events: none;
        z-index: 1;
      }
      .point-pin > * {
        position: relative;
        z-index: 2;
      }
      .point-pin.disabled {
        opacity: 0.4;
      }
      .weekly-grid {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .timeline-scroll {
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
      }
      .timeline-inner {
        min-width: 620px;
      }
      @media (max-width: 720px), (pointer: coarse) {
        .wrap {
          padding: 12px;
        }
        .axis-row {
          margin-left: 110px;
        }
        .row-label {
          width: 110px;
          font-size: 12px;
        }
        .track {
          height: 38px;
        }
        .bar,
        .point-pin {
          height: 28px;
          touch-action: manipulation;
        }
      }
    `
];
ce([
  f({ type: Array })
], F.prototype, "schedules", 2);
ce([
  f({ attribute: !1 })
], F.prototype, "solarToday", 2);
ce([
  f({ type: Array })
], F.prototype, "solarWeek", 2);
ce([
  f({ type: String })
], F.prototype, "nowIso", 2);
ce([
  m()
], F.prototype, "mode", 2);
ce([
  m()
], F.prototype, "selectedWeekday", 2);
F = ce([
  Z("cs-timeline-view")
], F);
var Is = Object.defineProperty, N = (t, e, i, s) => {
  for (var a = void 0, o = t.length - 1, n; o >= 0; o--)
    (n = t[o]) && (a = n(e, i, a) || a);
  return a && Is(e, i, a), a;
};
const Ye = class Ye extends P {
  constructor() {
    super(...arguments), this.narrow = !1, this.snapshot = null, this.loading = !0, this.errorMsg = "", this.activeView = "cards", this.searchQuery = "", this.selectedGroup = "ALL", this.selectedTag = "", this.editorOpen = !1, this.editingSchedule = null, this.settingsOpen = !1, this.settingsDraft = {}, this.deletingSchedule = null, this.deletingBusy = !1, this.runningConfirm = null, this.runningBusy = !1;
  }
  connectedCallback() {
    super.connectedCallback(), this._initConnection();
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.unsubWs && (this.unsubWs(), this.unsubWs = void 0);
  }
  updated(e) {
    e.has("hass") && this.hass && (this.api ? this.api.updateHass(this.hass, this.panel) : this._initConnection());
  }
  async _initConnection() {
    if (this.hass) {
      this.api ? this.api.updateHass(this.hass, this.panel) : this.api = new Qt(this.hass, this.panel), this.unsubWs && (this.unsubWs(), this.unsubWs = void 0), this.loading = !0, this.errorMsg = "";
      try {
        const { initial: e, unsub: i } = await this.api.subscribe((s) => {
          this.snapshot = s;
        });
        this.snapshot = e, this.unsubWs = i;
      } catch (e) {
        this.errorMsg = J(e);
      } finally {
        this.loading = !1;
      }
    }
  }
  _toggleSidebar() {
    this.dispatchEvent(
      new CustomEvent("hass-toggle-menu", { bubbles: !0, composed: !0 })
    );
  }
  _getGroups(e) {
    const i = /* @__PURE__ */ new Set();
    for (const s of e)
      s.group && i.add(s.group);
    return [...i].sort((s, a) => s.localeCompare(a));
  }
  _getTags(e) {
    const i = /* @__PURE__ */ new Set();
    for (const s of e)
      for (const a of s.tags || []) i.add(a);
    return [...i].sort((s, a) => s.localeCompare(a));
  }
  _getAreas() {
    var i, s;
    const e = /* @__PURE__ */ new Map();
    for (const a of ((i = this.snapshot) == null ? void 0 : i.areas) || [])
      e.set(a.area_id, a);
    for (const a of Object.values(((s = this.hass) == null ? void 0 : s.areas) || {}))
      e.has(a.area_id) || e.set(a.area_id, a);
    return [...e.values()].sort((a, o) => a.name.localeCompare(o.name));
  }
  _filterSchedules(e) {
    const i = this.searchQuery.trim().toLowerCase();
    return e.filter((s) => !(this.selectedGroup === "__UNGROUPED__" && s.group || this.selectedGroup !== "ALL" && this.selectedGroup !== "__UNGROUPED__" && s.group !== this.selectedGroup || this.selectedTag && !(s.tags || []).includes(this.selectedTag) || i && !`${s.name} ${s.group} ${(s.tags || []).join(" ")}`.toLowerCase().includes(i)));
  }
  async _onToggle(e) {
    if (this.api)
      try {
        this.snapshot = await this.api.toggleSchedule(
          e.detail.scheduleId,
          e.detail.enabled
        );
      } catch (i) {
        this.errorMsg = J(i);
      }
  }
  _onDelete(e) {
    this.deletingSchedule = e.detail;
  }
  async _confirmDelete() {
    if (!this.api || !this.deletingSchedule) return;
    const e = this.deletingSchedule;
    this.deletingBusy = !0;
    try {
      const i = await this.api.deleteSchedule(e.id);
      this.snapshot = i, this.deletingSchedule = null;
      const s = i.schedules || [];
      this.selectedGroup !== "ALL" && this.selectedGroup !== "__UNGROUPED__" && !s.some((a) => a.group === this.selectedGroup) && (this.selectedGroup = "ALL"), this.selectedTag && !s.some((a) => (a.tags || []).includes(this.selectedTag)) && (this.selectedTag = "");
    } catch (i) {
      this.errorMsg = J(i), this.deletingSchedule = null;
    } finally {
      this.deletingBusy = !1;
    }
  }
  _onRunNow(e) {
    const i = e.detail.startActions.length > 0 ? "start" : "end";
    this.runningConfirm = {
      ...e.detail,
      selectedPhase: i
    };
  }
  async _confirmRunNow() {
    if (!this.api || !this.runningConfirm) return;
    const { schedule: e, startActions: i, endActions: s, selectedPhase: a } = this.runningConfirm;
    if ((a === "end" ? s : i).length !== 0) {
      this.runningBusy = !0, this.errorMsg = "";
      try {
        const n = await this.api.runSchedulePhase(e.id, a);
        n.snapshot && (this.snapshot = n.snapshot), n.success || (this.errorMsg = n.error || "Failed to run actions."), this.runningConfirm = null;
      } catch (n) {
        this.errorMsg = J(n), this.runningConfirm = null;
      } finally {
        this.runningBusy = !1;
      }
    }
  }
  async _saveSettings() {
    if (this.api) {
      this.errorMsg = "";
      try {
        this.snapshot = await this.api.updateSettings({
          non_admin_permission: this.settingsDraft.non_admin_permission || "full"
        }), this.settingsOpen = !1;
      } catch (e) {
        this.errorMsg = J(e);
      }
    }
  }
  render() {
    var c, r, d, p, u, h, b, y, $, v, g, C, w;
    const e = ((c = this.snapshot) == null ? void 0 : c.schedules) || [], i = ((r = this.snapshot) == null ? void 0 : r.permissions) || {
      is_admin: !!((p = (d = this.hass) == null ? void 0 : d.user) != null && p.is_admin),
      non_admin_permission: "full",
      can_view: !0,
      can_toggle: !0,
      can_run: !0,
      can_edit: !0,
      can_manage_settings: !!((h = (u = this.hass) == null ? void 0 : u.user) != null && h.is_admin)
    }, s = this._getGroups(e), a = this._getTags(e);
    this.selectedGroup !== "ALL" && this.selectedGroup !== "__UNGROUPED__" && !s.includes(this.selectedGroup) && (this.selectedGroup = "ALL"), this.selectedTag && !a.includes(this.selectedTag) && (this.selectedTag = "");
    const o = this._filterSchedules(e), n = ((y = (b = this.snapshot) == null ? void 0 : b.settings) == null ? void 0 : y.panel_title) || ((v = ($ = this.panel) == null ? void 0 : $.config) == null ? void 0 : v.panel_title) || Jt;
    return l`
      <header class="app-bar">
        <div class="brand">
          ${this.narrow ? l`
                <button type="button" class="btn btn-icon" @click=${this._toggleSidebar}>
                  ${x("mdi:menu", 20)}
                </button>
              ` : ""}
          ${x("mdi:calendar-clock", 22)}
          <span>${Yt}</span>
        </div>

        <div class="top-controls">
          <div class="seg">
            <button
              type="button"
              class=${this.activeView === "cards" ? "active" : ""}
              @click=${() => this.activeView = "cards"}
            >
              ${x("mdi:view-grid-outline", 16)} Cards
            </button>
            <button
              type="button"
              class=${this.activeView === "timeline" ? "active" : ""}
              @click=${() => this.activeView = "timeline"}
            >
              ${x("mdi:chart-timeline", 16)} Timeline
            </button>
          </div>

          ${i.can_manage_settings ? l`
                <button
                  type="button"
                  class="btn btn-icon"
                  title="Permissions & Panel Settings"
                  @click=${() => {
      var _;
      this.settingsDraft = {
        ...((_ = this.snapshot) == null ? void 0 : _.settings) || {
          panel_title: n,
          panel_icon: "mdi:calendar-clock",
          non_admin_permission: "full"
        }
      }, this.settingsOpen = !0;
    }}
                >
                  ${x("mdi:shield-account", 18)}
                </button>
              ` : ""}

          ${i.can_edit ? l`
                <button
                  type="button"
                  class="btn btn-primary"
                  @click=${() => {
      this.editingSchedule = null, this.editorOpen = !0;
    }}
                >
                  ${x("mdi:plus", 16)} New Schedule
                </button>
              ` : ""}
        </div>
      </header>

      <main class="content">
        ${this.errorMsg ? l`
              <div style="padding:10px 14px; border-radius:10px; background:color-mix(in srgb, var(--cs-error) 14%, transparent); color:var(--cs-error);">
                ${this.errorMsg}
              </div>
            ` : ""}

        <div class="filters-bar">
          <div class="group-tabs">
            <button
              type="button"
              class="tab-pill ${this.selectedGroup === "ALL" ? "active" : ""}"
              @click=${() => this.selectedGroup = "ALL"}
            >
              All (${e.length})
            </button>
            ${s.map(
      (_) => l`
                <button
                  type="button"
                  class="tab-pill ${this.selectedGroup === _ ? "active" : ""}"
                  @click=${() => this.selectedGroup = _}
                >
                  ${_}
                </button>
              `
    )}
            ${e.some((_) => !_.group) && s.length > 0 ? l`
                  <button
                    type="button"
                    class="tab-pill ${this.selectedGroup === "__UNGROUPED__" ? "active" : ""}"
                    @click=${() => this.selectedGroup = "__UNGROUPED__"}
                  >
                    Ungrouped
                  </button>
                ` : ""}
            ${a.map(
      (_) => l`
                <button
                  type="button"
                  class="tab-pill ${this.selectedTag === _ ? "active" : ""}"
                  @click=${() => this.selectedTag = this.selectedTag === _ ? "" : _}
                >
                  #${_}
                </button>
              `
    )}
          </div>

          <input
            class="input search-input"
            placeholder="Search schedules..."
            .value=${this.searchQuery}
            @input=${(_) => this.searchQuery = _.target.value}
          />
        </div>

        ${this.loading && !this.snapshot ? l`<div class="empty-state">Loading schedules...</div>` : this.activeView === "timeline" ? l`
                <cs-timeline-view
                  .schedules=${o}
                  .solarToday=${(g = this.snapshot) == null ? void 0 : g.solar_today}
                  .solarWeek=${((C = this.snapshot) == null ? void 0 : C.solar_week) || []}
                  .nowIso=${((w = this.snapshot) == null ? void 0 : w.now) || ""}
                  @edit-schedule=${(_) => {
      this.editingSchedule = _.detail, this.editorOpen = !0;
    }}
                ></cs-timeline-view>
              ` : this._renderCardsGrouped(o, i)}
      </main>

      ${this.editorOpen ? l`
            <cs-schedule-editor
              .schedule=${this.editingSchedule}
              .existingGroups=${s}
              .availableAreas=${this._getAreas()}
              .hass=${this.hass}
              .api=${this.api}
              .readOnly=${!i.can_edit}
              @close=${() => this.editorOpen = !1}
              @snapshot-updated=${(_) => {
      _.detail && (this.snapshot = _.detail);
    }}
              @saved=${(_) => {
      _.detail && (this.snapshot = _.detail);
    }}
            ></cs-schedule-editor>
          ` : ""}

      ${this.settingsOpen ? l`
            <div
              class="modal-backdrop"
              @click=${(_) => _.target === _.currentTarget && (this.settingsOpen = !1)}
            >
              <div class="modal-card">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <strong>Access & Sidebar Settings</strong>
                  <button
                    type="button"
                    class="btn btn-icon btn-sm"
                    @click=${() => this.settingsOpen = !1}
                  >
                    ${x("mdi:close", 16)}
                  </button>
                </div>

                <div>
                  <label class="field-label">Non-Admin User Permissions</label>
                  <select
                    class="select"
                    .value=${this.settingsDraft.non_admin_permission || "full"}
                    @change=${(_) => this.settingsDraft = {
      ...this.settingsDraft,
      non_admin_permission: _.target.value
    }}
                  >
                    <option
                      value="full"
                      ?selected=${(this.settingsDraft.non_admin_permission || "full") === "full"}
                    >
                      Full access (view, toggle, create, edit, delete)
                    </option>
                    <option
                      value="toggle_only"
                      ?selected=${this.settingsDraft.non_admin_permission === "toggle_only"}
                    >
                      Toggle & run (view, enable/disable, and run schedules)
                    </option>
                    <option
                      value="view_only"
                      ?selected=${this.settingsDraft.non_admin_permission === "view_only"}
                    >
                      View only
                    </option>
                  </select>
                </div>

                <div style="display:flex; justify-content:flex-end; gap:8px;">
                  <button
                    type="button"
                    class="btn"
                    @click=${() => this.settingsOpen = !1}
                  >
                    Cancel
                  </button>
                  <button type="button" class="btn btn-primary" @click=${this._saveSettings}>
                    Save Settings
                  </button>
                </div>
              </div>
            </div>
          ` : ""}

      ${this.deletingSchedule ? l`
            <div
              class="modal-backdrop"
              @click=${(_) => _.target === _.currentTarget && !this.deletingBusy && (this.deletingSchedule = null)}
            >
              <div class="modal-card" role="dialog" aria-label="Delete Schedule Confirmation">
                <div class="delete-head">
                  <div class="delete-icon">${x("mdi:delete", 22)}</div>
                  <div>
                    <strong style="font-size:16px;">Delete "${this.deletingSchedule.name}"?</strong>
                    <div style="font-size:12px; color:var(--cs-text-muted); margin-top:2px;">
                      This cannot be undone.
                    </div>
                  </div>
                </div>

                <div style="font-size:13px; color:var(--cs-text-muted); line-height:1.45;">
                  Removing this schedule will permanently delete its configuration and its Home Assistant
                  <code>binary_sensor</code> and <code>switch</code> entities.
                </div>

                <div style="display:flex; justify-content:flex-end; gap:8px;">
                  <button
                    type="button"
                    class="btn"
                    ?disabled=${this.deletingBusy}
                    @click=${() => this.deletingSchedule = null}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    class="btn btn-danger-solid"
                    ?disabled=${this.deletingBusy}
                    @click=${this._confirmDelete}
                  >
                    ${this.deletingBusy ? "Deleting..." : "Delete Schedule"}
                  </button>
                </div>
              </div>
            </div>
          ` : ""}

      ${this.runningConfirm ? (() => {
      const { schedule: _, startActions: D, endActions: S, hasWindows: E, selectedPhase: se } = this.runningConfirm, fe = se === "end" ? S : D, de = E || D.length > 0 && S.length > 0, Ce = de ? se === "end" ? "Run End Actions" : "Run Start Actions" : "Run Actions";
      return l`
              <div
                class="modal-backdrop"
                @click=${(ie) => ie.target === ie.currentTarget && !this.runningBusy && (this.runningConfirm = null)}
              >
                <div class="modal-card" role="dialog" aria-label="Run Actions Confirmation">
                  <div class="delete-head">
                    <div class="run-icon">${x("mdi:play", 22)}</div>
                    <div>
                      <strong style="font-size:16px;">
                        Run Actions for "${_.name}"
                      </strong>
                      <div style="font-size:12px; color:var(--cs-text-muted); margin-top:2px;">
                        ${de ? "Choose whether to run the Start Actions or End Actions right now." : "Confirm to run this routine's actions right now."}
                      </div>
                    </div>
                  </div>

                  ${de ? l`
                        <div class="seg" style="width:100%;">
                          <button
                            type="button"
                            style="flex:1; justify-content:center;"
                            class=${se === "start" ? "active" : ""}
                            ?disabled=${this.runningBusy || D.length === 0}
                            @click=${() => this.runningConfirm = {
        ...this.runningConfirm,
        selectedPhase: "start"
      }}
                          >
                            Start Actions (${D.length})
                          </button>
                          <button
                            type="button"
                            style="flex:1; justify-content:center;"
                            class=${se === "end" ? "active" : ""}
                            ?disabled=${this.runningBusy || S.length === 0}
                            @click=${() => this.runningConfirm = {
        ...this.runningConfirm,
        selectedPhase: "end"
      }}
                          >
                            End Actions (${S.length})
                          </button>
                        </div>
                      ` : ""}

                  <div class="run-actions-list">
                    ${fe.length > 0 ? fe.map(
        (ie) => l`<span class="pill">${Je(ie, this.hass)}</span>`
      ) : l`<span style="font-size:12px; color:var(--cs-text-muted);">
                          No actions configured for this phase.
                        </span>`}
                  </div>

                  <div style="display:flex; justify-content:flex-end; gap:8px;">
                    <button
                      type="button"
                      class="btn"
                      ?disabled=${this.runningBusy}
                      @click=${() => this.runningConfirm = null}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      class="btn btn-primary"
                      ?disabled=${this.runningBusy || fe.length === 0}
                      @click=${this._confirmRunNow}
                    >
                      ${this.runningBusy ? "Running..." : Ce}
                    </button>
                  </div>
                </div>
              </div>
            `;
    })() : ""}
    `;
  }
  _renderCardsGrouped(e, i) {
    if (e.length === 0)
      return l`
        <div class="empty-state">
          <p style="margin:0 0 10px;">No schedules match the current view.</p>
          ${i.can_edit ? l`
                <button
                  type="button"
                  class="btn btn-primary"
                  @click=${() => {
        this.editingSchedule = null, this.editorOpen = !0;
      }}
                >
                  ${x("mdi:plus", 16)} Create Your First Schedule
                </button>
              ` : ""}
        </div>
      `;
    const s = /* @__PURE__ */ new Map();
    for (const a of e) {
      const o = a.group || "General", n = s.get(o) || [];
      n.push(a), s.set(o, n);
    }
    return l`
      ${[...s.entries()].map(
      ([a, o]) => l`
          <section class="group-section">
            <div class="group-heading">
              ${x("mdi:folder-outline", 15)}
              <span>${a} (${o.length})</span>
            </div>
            <div class="cards-grid">
              ${o.map(
        (n) => {
          var c;
          return l`
                  <cs-schedule-card
                    .schedule=${n}
                    .permissions=${i}
                    .hass=${this.hass}
                    .nowIso=${((c = this.snapshot) == null ? void 0 : c.now) || ""}
                    @toggle-schedule=${this._onToggle}
                    @edit-schedule=${(r) => {
            this.editingSchedule = r.detail, this.editorOpen = !0;
          }}
                    @run-schedule-now=${this._onRunNow}
                    @delete-schedule=${this._onDelete}
                  ></cs-schedule-card>
                `;
        }
      )}
            </div>
          </section>
        `
    )}
    `;
  }
};
Ye.styles = [
  G,
  I`
      :host {
        display: block;
        min-height: 100vh;
        background: var(--cs-bg);
      }
      .app-bar {
        position: sticky;
        top: 0;
        z-index: 20;
        background: var(--cs-card);
        border-bottom: 1px solid var(--cs-divider);
        padding: 12px 18px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
      }
      .brand {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 18px;
        font-weight: 600;
      }
      .top-controls {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .seg {
        display: inline-flex;
        border: 1px solid var(--cs-divider);
        border-radius: 8px;
        overflow: hidden;
      }
      .seg button {
        border: none;
        background: transparent;
        color: var(--cs-text-muted);
        padding: 6px 12px;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-family: inherit;
      }
      .seg button.active {
        background: var(--cs-primary);
        color: #fff;
      }
      .content {
        max-width: 1320px;
        margin: 0 auto;
        padding: 16px 18px 36px;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .filters-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
      }
      .group-tabs {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .tab-pill {
        border: 1px solid var(--cs-divider);
        background: var(--cs-card);
        color: var(--cs-text-muted);
        border-radius: 999px;
        padding: 5px 12px;
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
        font-family: inherit;
      }
      .tab-pill.active {
        background: var(--cs-primary);
        border-color: var(--cs-primary);
        color: #fff;
      }
      .group-section {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .group-heading {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--cs-text-muted);
      }
      .cards-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 310px), 1fr));
        gap: 14px;
      }
      .search-input {
        max-width: 250px;
      }
      @media (max-width: 640px) {
        .app-bar {
          padding: 10px 12px;
        }
        .content {
          padding: 12px 12px 28px;
        }
        .filters-bar {
          flex-direction: column;
          align-items: stretch;
        }
        .group-tabs {
          flex-wrap: nowrap;
          overflow-x: auto;
          padding-bottom: 4px;
          -webkit-overflow-scrolling: touch;
        }
        .tab-pill {
          white-space: nowrap;
        }
        .search-input {
          max-width: 100%;
        }
      }
      .empty-state {
        background: var(--cs-card);
        border: 1px dashed var(--cs-divider);
        border-radius: var(--cs-radius);
        padding: 36px 20px;
        text-align: center;
        color: var(--cs-text-muted);
      }
      .modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.5);
        z-index: 95;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .modal-card {
        width: min(460px, 100%);
        background: var(--cs-card);
        border: 1px solid var(--cs-divider);
        border-radius: 14px;
        padding: 18px;
        display: flex;
        flex-direction: column;
        gap: 14px;
        box-shadow: 0 12px 36px rgba(0, 0, 0, 0.28);
      }
      .delete-head {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .delete-icon {
        width: 40px;
        height: 40px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: color-mix(in srgb, var(--cs-error) 14%, transparent);
        color: var(--cs-error);
        flex-shrink: 0;
      }
      .btn-danger-solid {
        background: var(--cs-error);
        color: #ffffff;
        border-color: var(--cs-error);
      }
      .btn-danger-solid:hover:not(:disabled) {
        background: var(--cs-error);
        filter: brightness(1.08);
      }
      .run-icon {
        width: 40px;
        height: 40px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: color-mix(in srgb, var(--cs-primary) 14%, transparent);
        color: var(--cs-primary);
        flex-shrink: 0;
      }
      .run-actions-list {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        padding: 10px 12px;
        border-radius: 8px;
        background: var(--cs-bg);
        border: 1px solid var(--cs-divider);
      }
    `
];
let O = Ye;
N([
  f({ attribute: !1 })
], O.prototype, "hass");
N([
  f({ type: Boolean })
], O.prototype, "narrow");
N([
  f({ attribute: !1 })
], O.prototype, "panel");
N([
  m()
], O.prototype, "snapshot");
N([
  m()
], O.prototype, "loading");
N([
  m()
], O.prototype, "errorMsg");
N([
  m()
], O.prototype, "activeView");
N([
  m()
], O.prototype, "searchQuery");
N([
  m()
], O.prototype, "selectedGroup");
N([
  m()
], O.prototype, "selectedTag");
N([
  m()
], O.prototype, "editorOpen");
N([
  m()
], O.prototype, "editingSchedule");
N([
  m()
], O.prototype, "settingsOpen");
N([
  m()
], O.prototype, "settingsDraft");
N([
  m()
], O.prototype, "deletingSchedule");
N([
  m()
], O.prototype, "deletingBusy");
N([
  m()
], O.prototype, "runningConfirm");
N([
  m()
], O.prototype, "runningBusy");
customElements.get(ct) || customElements.define(ct, O);
export {
  O as CustomSchedulesPanel
};
