/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ce = globalThis, Ue = Ce.ShadowRoot && (Ce.ShadyCSS === void 0 || Ce.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Ge = Symbol(), Ke = /* @__PURE__ */ new WeakMap();
let bt = class {
  constructor(e, s, i) {
    if (this._$cssResult$ = !0, i !== Ge) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = s;
  }
  get styleSheet() {
    let e = this.o;
    const s = this.t;
    if (Ue && e === void 0) {
      const i = s !== void 0 && s.length === 1;
      i && (e = Ke.get(s)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && Ke.set(s, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const St = (t) => new bt(typeof t == "string" ? t : t + "", void 0, Ge), z = (t, ...e) => {
  const s = t.length === 1 ? t[0] : e.reduce((i, n, r) => i + ((a) => {
    if (a._$cssResult$ === !0) return a.cssText;
    if (typeof a == "number") return a;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + a + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(n) + t[r + 1], t[0]);
  return new bt(s, t, Ge);
}, At = (t, e) => {
  if (Ue) t.adoptedStyleSheets = e.map((s) => s instanceof CSSStyleSheet ? s : s.styleSheet);
  else for (const s of e) {
    const i = document.createElement("style"), n = Ce.litNonce;
    n !== void 0 && i.setAttribute("nonce", n), i.textContent = s.cssText, t.appendChild(i);
  }
}, Je = Ue ? (t) => t : (t) => t instanceof CSSStyleSheet ? ((e) => {
  let s = "";
  for (const i of e.cssRules) s += i.cssText;
  return St(s);
})(t) : t;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Et, defineProperty: Ot, getOwnPropertyDescriptor: Ct, getOwnPropertyNames: Mt, getOwnPropertySymbols: Tt, getPrototypeOf: Dt } = Object, J = globalThis, Ye = J.trustedTypes, Nt = Ye ? Ye.emptyScript : "", Ne = J.reactiveElementPolyfillSupport, fe = (t, e) => t, Me = { toAttribute(t, e) {
  switch (e) {
    case Boolean:
      t = t ? Nt : null;
      break;
    case Object:
    case Array:
      t = t == null ? t : JSON.stringify(t);
  }
  return t;
}, fromAttribute(t, e) {
  let s = t;
  switch (e) {
    case Boolean:
      s = t !== null;
      break;
    case Number:
      s = t === null ? null : Number(t);
      break;
    case Object:
    case Array:
      try {
        s = JSON.parse(t);
      } catch {
        s = null;
      }
  }
  return s;
} }, We = (t, e) => !Et(t, e), Qe = { attribute: !0, type: String, converter: Me, reflect: !1, useDefault: !1, hasChanged: We };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), J.litPropertyMetadata ?? (J.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let pe = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, s = Qe) {
    if (s.state && (s.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((s = Object.create(s)).wrapped = !0), this.elementProperties.set(e, s), !s.noAccessor) {
      const i = Symbol(), n = this.getPropertyDescriptor(e, i, s);
      n !== void 0 && Ot(this.prototype, e, n);
    }
  }
  static getPropertyDescriptor(e, s, i) {
    const { get: n, set: r } = Ct(this.prototype, e) ?? { get() {
      return this[s];
    }, set(a) {
      this[s] = a;
    } };
    return { get: n, set(a) {
      const d = n == null ? void 0 : n.call(this);
      r == null || r.call(this, a), this.requestUpdate(e, d, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? Qe;
  }
  static _$Ei() {
    if (this.hasOwnProperty(fe("elementProperties"))) return;
    const e = Dt(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(fe("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(fe("properties"))) {
      const s = this.properties, i = [...Mt(s), ...Tt(s)];
      for (const n of i) this.createProperty(n, s[n]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const s = litPropertyMetadata.get(e);
      if (s !== void 0) for (const [i, n] of s) this.elementProperties.set(i, n);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [s, i] of this.elementProperties) {
      const n = this._$Eu(s, i);
      n !== void 0 && this._$Eh.set(n, s);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const s = [];
    if (Array.isArray(e)) {
      const i = new Set(e.flat(1 / 0).reverse());
      for (const n of i) s.unshift(Je(n));
    } else e !== void 0 && s.push(Je(e));
    return s;
  }
  static _$Eu(e, s) {
    const i = s.attribute;
    return i === !1 ? void 0 : typeof i == "string" ? i : typeof e == "string" ? e.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    var e;
    this._$ES = new Promise((s) => this.enableUpdating = s), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), (e = this.constructor.l) == null || e.forEach((s) => s(this));
  }
  addController(e) {
    var s;
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(e), this.renderRoot !== void 0 && this.isConnected && ((s = e.hostConnected) == null || s.call(e));
  }
  removeController(e) {
    var s;
    (s = this._$EO) == null || s.delete(e);
  }
  _$E_() {
    const e = /* @__PURE__ */ new Map(), s = this.constructor.elementProperties;
    for (const i of s.keys()) this.hasOwnProperty(i) && (e.set(i, this[i]), delete this[i]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return At(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    var e;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (e = this._$EO) == null || e.forEach((s) => {
      var i;
      return (i = s.hostConnected) == null ? void 0 : i.call(s);
    });
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    var e;
    (e = this._$EO) == null || e.forEach((s) => {
      var i;
      return (i = s.hostDisconnected) == null ? void 0 : i.call(s);
    });
  }
  attributeChangedCallback(e, s, i) {
    this._$AK(e, i);
  }
  _$ET(e, s) {
    var r;
    const i = this.constructor.elementProperties.get(e), n = this.constructor._$Eu(e, i);
    if (n !== void 0 && i.reflect === !0) {
      const a = (((r = i.converter) == null ? void 0 : r.toAttribute) !== void 0 ? i.converter : Me).toAttribute(s, i.type);
      this._$Em = e, a == null ? this.removeAttribute(n) : this.setAttribute(n, a), this._$Em = null;
    }
  }
  _$AK(e, s) {
    var r, a;
    const i = this.constructor, n = i._$Eh.get(e);
    if (n !== void 0 && this._$Em !== n) {
      const d = i.getPropertyOptions(n), o = typeof d.converter == "function" ? { fromAttribute: d.converter } : ((r = d.converter) == null ? void 0 : r.fromAttribute) !== void 0 ? d.converter : Me;
      this._$Em = n;
      const c = o.fromAttribute(s, d.type);
      this[n] = c ?? ((a = this._$Ej) == null ? void 0 : a.get(n)) ?? c, this._$Em = null;
    }
  }
  requestUpdate(e, s, i, n = !1, r) {
    var a;
    if (e !== void 0) {
      const d = this.constructor;
      if (n === !1 && (r = this[e]), i ?? (i = d.getPropertyOptions(e)), !((i.hasChanged ?? We)(r, s) || i.useDefault && i.reflect && r === ((a = this._$Ej) == null ? void 0 : a.get(e)) && !this.hasAttribute(d._$Eu(e, i)))) return;
      this.C(e, s, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, s, { useDefault: i, reflect: n, wrapped: r }, a) {
    i && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, a ?? s ?? this[e]), r !== !0 || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || i || (s = void 0), this._$AL.set(e, s)), n === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (s) {
      Promise.reject(s);
    }
    const e = this.scheduleUpdate();
    return e != null && await e, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    var i;
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [r, a] of this._$Ep) this[r] = a;
        this._$Ep = void 0;
      }
      const n = this.constructor.elementProperties;
      if (n.size > 0) for (const [r, a] of n) {
        const { wrapped: d } = a, o = this[r];
        d !== !0 || this._$AL.has(r) || o === void 0 || this.C(r, void 0, a, o);
      }
    }
    let e = !1;
    const s = this._$AL;
    try {
      e = this.shouldUpdate(s), e ? (this.willUpdate(s), (i = this._$EO) == null || i.forEach((n) => {
        var r;
        return (r = n.hostUpdate) == null ? void 0 : r.call(n);
      }), this.update(s)) : this._$EM();
    } catch (n) {
      throw e = !1, this._$EM(), n;
    }
    e && this._$AE(s);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    var s;
    (s = this._$EO) == null || s.forEach((i) => {
      var n;
      return (n = i.hostUpdated) == null ? void 0 : n.call(i);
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
    this._$Eq && (this._$Eq = this._$Eq.forEach((s) => this._$ET(s, this[s]))), this._$EM();
  }
  updated(e) {
  }
  firstUpdated(e) {
  }
};
pe.elementStyles = [], pe.shadowRootOptions = { mode: "open" }, pe[fe("elementProperties")] = /* @__PURE__ */ new Map(), pe[fe("finalized")] = /* @__PURE__ */ new Map(), Ne == null || Ne({ ReactiveElement: pe }), (J.reactiveElementVersions ?? (J.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ye = globalThis, Xe = (t) => t, Te = ye.trustedTypes, et = Te ? Te.createPolicy("lit-html", { createHTML: (t) => t }) : void 0, gt = "$lit$", q = `lit$${Math.random().toFixed(9).slice(2)}$`, mt = "?" + q, Pt = `<${mt}>`, re = document, xe = () => re.createComment(""), we = (t) => t === null || typeof t != "object" && typeof t != "function", Fe = Array.isArray, zt = (t) => Fe(t) || typeof (t == null ? void 0 : t[Symbol.iterator]) == "function", Pe = `[ 	
\f\r]`, me = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, tt = /-->/g, st = />/g, se = RegExp(`>|${Pe}(?:([^\\s"'>=/]+)(${Pe}*=${Pe}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), it = /'/g, nt = /"/g, ft = /^(?:script|style|textarea|title)$/i, yt = (t) => (e, ...s) => ({ _$litType$: t, strings: e, values: s }), l = yt(1), Ht = yt(2), he = Symbol.for("lit-noChange"), E = Symbol.for("lit-nothing"), at = /* @__PURE__ */ new WeakMap(), ie = re.createTreeWalker(re, 129);
function $t(t, e) {
  if (!Fe(t) || !t.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return et !== void 0 ? et.createHTML(e) : e;
}
const Lt = (t, e) => {
  const s = t.length - 1, i = [];
  let n, r = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", a = me;
  for (let d = 0; d < s; d++) {
    const o = t[d];
    let c, p, u = -1, h = 0;
    for (; h < o.length && (a.lastIndex = h, p = a.exec(o), p !== null); ) h = a.lastIndex, a === me ? p[1] === "!--" ? a = tt : p[1] !== void 0 ? a = st : p[2] !== void 0 ? (ft.test(p[2]) && (n = RegExp("</" + p[2], "g")), a = se) : p[3] !== void 0 && (a = se) : a === se ? p[0] === ">" ? (a = n ?? me, u = -1) : p[1] === void 0 ? u = -2 : (u = a.lastIndex - p[2].length, c = p[1], a = p[3] === void 0 ? se : p[3] === '"' ? nt : it) : a === nt || a === it ? a = se : a === tt || a === st ? a = me : (a = se, n = void 0);
    const f = a === se && t[d + 1].startsWith("/>") ? " " : "";
    r += a === me ? o + Pt : u >= 0 ? (i.push(c), o.slice(0, u) + gt + o.slice(u) + q + f) : o + q + (u === -2 ? d : f);
  }
  return [$t(t, r + (t[s] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class ke {
  constructor({ strings: e, _$litType$: s }, i) {
    let n;
    this.parts = [];
    let r = 0, a = 0;
    const d = e.length - 1, o = this.parts, [c, p] = Lt(e, s);
    if (this.el = ke.createElement(c, i), ie.currentNode = this.el.content, s === 2 || s === 3) {
      const u = this.el.content.firstChild;
      u.replaceWith(...u.childNodes);
    }
    for (; (n = ie.nextNode()) !== null && o.length < d; ) {
      if (n.nodeType === 1) {
        if (n.hasAttributes()) for (const u of n.getAttributeNames()) if (u.endsWith(gt)) {
          const h = p[a++], f = n.getAttribute(u).split(q), _ = /([.?@])?(.*)/.exec(h);
          o.push({ type: 1, index: r, name: _[2], strings: f, ctor: _[1] === "." ? Rt : _[1] === "?" ? It : _[1] === "@" ? jt : De }), n.removeAttribute(u);
        } else u.startsWith(q) && (o.push({ type: 6, index: r }), n.removeAttribute(u));
        if (ft.test(n.tagName)) {
          const u = n.textContent.split(q), h = u.length - 1;
          if (h > 0) {
            n.textContent = Te ? Te.emptyScript : "";
            for (let f = 0; f < h; f++) n.append(u[f], xe()), ie.nextNode(), o.push({ type: 2, index: ++r });
            n.append(u[h], xe());
          }
        }
      } else if (n.nodeType === 8) if (n.data === mt) o.push({ type: 2, index: r });
      else {
        let u = -1;
        for (; (u = n.data.indexOf(q, u + 1)) !== -1; ) o.push({ type: 7, index: r }), u += q.length - 1;
      }
      r++;
    }
  }
  static createElement(e, s) {
    const i = re.createElement("template");
    return i.innerHTML = e, i;
  }
}
function ve(t, e, s = t, i) {
  var a, d;
  if (e === he) return e;
  let n = i !== void 0 ? (a = s._$Co) == null ? void 0 : a[i] : s._$Cl;
  const r = we(e) ? void 0 : e._$litDirective$;
  return (n == null ? void 0 : n.constructor) !== r && ((d = n == null ? void 0 : n._$AO) == null || d.call(n, !1), r === void 0 ? n = void 0 : (n = new r(t), n._$AT(t, s, i)), i !== void 0 ? (s._$Co ?? (s._$Co = []))[i] = n : s._$Cl = n), n !== void 0 && (e = ve(t, n._$AS(t, e.values), n, i)), e;
}
class Bt {
  constructor(e, s) {
    this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = s;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(e) {
    const { el: { content: s }, parts: i } = this._$AD, n = ((e == null ? void 0 : e.creationScope) ?? re).importNode(s, !0);
    ie.currentNode = n;
    let r = ie.nextNode(), a = 0, d = 0, o = i[0];
    for (; o !== void 0; ) {
      if (a === o.index) {
        let c;
        o.type === 2 ? c = new Ae(r, r.nextSibling, this, e) : o.type === 1 ? c = new o.ctor(r, o.name, o.strings, this, e) : o.type === 6 && (c = new Vt(r, this, e)), this._$AV.push(c), o = i[++d];
      }
      a !== (o == null ? void 0 : o.index) && (r = ie.nextNode(), a++);
    }
    return ie.currentNode = re, n;
  }
  p(e) {
    let s = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, s), s += i.strings.length - 2) : i._$AI(e[s])), s++;
  }
}
class Ae {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, s, i, n) {
    this.type = 2, this._$AH = E, this._$AN = void 0, this._$AA = e, this._$AB = s, this._$AM = i, this.options = n, this._$Cv = (n == null ? void 0 : n.isConnected) ?? !0;
  }
  get parentNode() {
    let e = this._$AA.parentNode;
    const s = this._$AM;
    return s !== void 0 && (e == null ? void 0 : e.nodeType) === 11 && (e = s.parentNode), e;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(e, s = this) {
    e = ve(this, e, s), we(e) ? e === E || e == null || e === "" ? (this._$AH !== E && this._$AR(), this._$AH = E) : e !== this._$AH && e !== he && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : zt(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== E && we(this._$AH) ? this._$AA.nextSibling.data = e : this.T(re.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var r;
    const { values: s, _$litType$: i } = e, n = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = ke.createElement($t(i.h, i.h[0]), this.options)), i);
    if (((r = this._$AH) == null ? void 0 : r._$AD) === n) this._$AH.p(s);
    else {
      const a = new Bt(n, this), d = a.u(this.options);
      a.p(s), this.T(d), this._$AH = a;
    }
  }
  _$AC(e) {
    let s = at.get(e.strings);
    return s === void 0 && at.set(e.strings, s = new ke(e)), s;
  }
  k(e) {
    Fe(this._$AH) || (this._$AH = [], this._$AR());
    const s = this._$AH;
    let i, n = 0;
    for (const r of e) n === s.length ? s.push(i = new Ae(this.O(xe()), this.O(xe()), this, this.options)) : i = s[n], i._$AI(r), n++;
    n < s.length && (this._$AR(i && i._$AB.nextSibling, n), s.length = n);
  }
  _$AR(e = this._$AA.nextSibling, s) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, s); e !== this._$AB; ) {
      const n = Xe(e).nextSibling;
      Xe(e).remove(), e = n;
    }
  }
  setConnected(e) {
    var s;
    this._$AM === void 0 && (this._$Cv = e, (s = this._$AP) == null || s.call(this, e));
  }
}
class De {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, s, i, n, r) {
    this.type = 1, this._$AH = E, this._$AN = void 0, this.element = e, this.name = s, this._$AM = n, this.options = r, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = E;
  }
  _$AI(e, s = this, i, n) {
    const r = this.strings;
    let a = !1;
    if (r === void 0) e = ve(this, e, s, 0), a = !we(e) || e !== this._$AH && e !== he, a && (this._$AH = e);
    else {
      const d = e;
      let o, c;
      for (e = r[0], o = 0; o < r.length - 1; o++) c = ve(this, d[i + o], s, o), c === he && (c = this._$AH[o]), a || (a = !we(c) || c !== this._$AH[o]), c === E ? e = E : e !== E && (e += (c ?? "") + r[o + 1]), this._$AH[o] = c;
    }
    a && !n && this.j(e);
  }
  j(e) {
    e === E ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Rt extends De {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === E ? void 0 : e;
  }
}
class It extends De {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== E);
  }
}
class jt extends De {
  constructor(e, s, i, n, r) {
    super(e, s, i, n, r), this.type = 5;
  }
  _$AI(e, s = this) {
    if ((e = ve(this, e, s, 0) ?? E) === he) return;
    const i = this._$AH, n = e === E && i !== E || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, r = e !== E && (i === E || n);
    n && this.element.removeEventListener(this.name, this, i), r && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var s;
    typeof this._$AH == "function" ? this._$AH.call(((s = this.options) == null ? void 0 : s.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Vt {
  constructor(e, s, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = s, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    ve(this, e);
  }
}
const ze = ye.litHtmlPolyfillSupport;
ze == null || ze(ke, Ae), (ye.litHtmlVersions ?? (ye.litHtmlVersions = [])).push("3.3.3");
const Ut = (t, e, s) => {
  const i = (s == null ? void 0 : s.renderBefore) ?? e;
  let n = i._$litPart$;
  if (n === void 0) {
    const r = (s == null ? void 0 : s.renderBefore) ?? null;
    i._$litPart$ = n = new Ae(e.insertBefore(xe(), r), r, void 0, s ?? {});
  }
  return n._$AI(t), n;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ne = globalThis;
class C extends pe {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var s;
    const e = super.createRenderRoot();
    return (s = this.renderOptions).renderBefore ?? (s.renderBefore = e.firstChild), e;
  }
  update(e) {
    const s = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Ut(s, this.renderRoot, this.renderOptions);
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
    return he;
  }
}
var vt;
C._$litElement$ = !0, C.finalized = !0, (vt = ne.litElementHydrateSupport) == null || vt.call(ne, { LitElement: C });
const He = ne.litElementPolyfillSupport;
He == null || He({ LitElement: C });
(ne.litElementVersions ?? (ne.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const F = (t) => (e, s) => {
  s !== void 0 ? s.addInitializer(() => {
    customElements.define(t, e);
  }) : customElements.define(t, e);
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Gt = { attribute: !0, type: String, converter: Me, reflect: !1, hasChanged: We }, Wt = (t = Gt, e, s) => {
  const { kind: i, metadata: n } = s;
  let r = globalThis.litPropertyMetadata.get(n);
  if (r === void 0 && globalThis.litPropertyMetadata.set(n, r = /* @__PURE__ */ new Map()), i === "setter" && ((t = Object.create(t)).wrapped = !0), r.set(s.name, t), i === "accessor") {
    const { name: a } = s;
    return { set(d) {
      const o = e.get.call(this);
      e.set.call(this, d), this.requestUpdate(a, o, t, !0, d);
    }, init(d) {
      return d !== void 0 && this.C(a, void 0, t, d), d;
    } };
  }
  if (i === "setter") {
    const { name: a } = s;
    return function(d) {
      const o = this[a];
      e.call(this, d), this.requestUpdate(a, o, t, !0, d);
    };
  }
  throw Error("Unsupported decorator location: " + i);
};
function m(t) {
  return (e, s) => typeof s == "object" ? Wt(t, e, s) : ((i, n, r) => {
    const a = n.hasOwnProperty(r);
    return n.constructor.createProperty(r, i), a ? Object.getOwnPropertyDescriptor(n, r) : void 0;
  })(t, e, s);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function g(t) {
  return m({ ...t, state: !0, attribute: !1 });
}
const Ft = "dawn_and_dusk_schedules", rt = "dawn-and-dusk-schedules-panel", Zt = "Schedules", qt = "Dawn & Dusk Schedules";
function ot(t) {
  const e = t == null ? void 0 : t.domain;
  return typeof e == "string" && e.length > 0 ? e : Ft;
}
class Kt {
  constructor(e, s) {
    this.hass = e, this.domain = ot(s == null ? void 0 : s.config);
  }
  updateHass(e, s) {
    this.hass = e, this.domain = ot(s == null ? void 0 : s.config);
  }
  async list() {
    return this.hass.callWS({
      type: `${this.domain}/list`
    });
  }
  async subscribe(e) {
    const s = await this.list(), i = await this.hass.connection.subscribeMessage(
      (n) => e(n),
      { type: `${this.domain}/subscribe` }
    );
    return { initial: s, unsub: i };
  }
  async createSchedule(e) {
    return (await this.hass.callWS({
      type: `${this.domain}/create`,
      schedule: e
    })).snapshot;
  }
  async updateSchedule(e, s) {
    return (await this.hass.callWS({
      type: `${this.domain}/update`,
      schedule_id: e,
      schedule: s
    })).snapshot;
  }
  async deleteSchedule(e) {
    return (await this.hass.callWS({
      type: `${this.domain}/delete`,
      schedule_id: e
    })).snapshot;
  }
  async toggleSchedule(e, s) {
    return (await this.hass.callWS({
      type: `${this.domain}/toggle`,
      schedule_id: e,
      ...s !== void 0 ? { enabled: s } : {}
    })).snapshot;
  }
  async previewSun(e, s) {
    return this.hass.callWS({
      type: `${this.domain}/preview_sun`,
      time_spec: e,
      ...s ? { weekdays: s } : {}
    });
  }
  async testActions(e, s) {
    return this.hass.callWS({
      type: `${this.domain}/test_actions`,
      actions: e,
      ...s ? { schedule_id: s } : {}
    });
  }
  async updateSettings(e) {
    return this.hass.callWS({
      type: `${this.domain}/settings/update`,
      ...e
    });
  }
  async renameEntities(e, s) {
    return this.hass.callWS({
      type: `${this.domain}/rename_entities`,
      schedule_id: e,
      new_name: s
    });
  }
}
const V = z`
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
function ae(t) {
  return !t || !t.includes(".") ? "" : t.split(".", 1)[0];
}
function Re(t) {
  var s;
  const e = (s = t.target) == null ? void 0 : s.entity_id;
  return Array.isArray(e) ? e[0] ?? "" : typeof e == "string" ? e : "";
}
function Se(t, e) {
  var n, r;
  if (!e) return "Unknown entity";
  const s = (n = t == null ? void 0 : t.states) == null ? void 0 : n[e], i = (r = s == null ? void 0 : s.attributes) == null ? void 0 : r.friendly_name;
  return typeof i == "string" && i.trim() ? i : e;
}
function Ze(t, e) {
  var d;
  const s = Re(t), i = s ? Se(e, s) : (d = t.target) != null && d.area_id ? `Area: ${String(t.target.area_id)}` : t.service || "New Action";
  if (!t.service || !t.service.includes("."))
    return `${i} · No action selected`;
  const [n, r] = t.service.split("."), a = t.data || {};
  if (n === "light") {
    if (r === "turn_off") return `${i} · Off`;
    const o = [];
    return typeof a.brightness_pct == "number" ? o.push(`${a.brightness_pct}%`) : typeof a.brightness == "number" && o.push(`${Math.round(a.brightness / 255 * 100)}%`), typeof a.kelvin == "number" ? o.push(`${a.kelvin}K`) : typeof a.color_temp_kelvin == "number" && o.push(`${a.color_temp_kelvin}K`), Array.isArray(a.rgb_color) && o.push(`RGB(${a.rgb_color.join(",")})`), r === "toggle" ? `${i} · Toggle` : o.length ? `${i} · ${o.join(" ")}` : `${i} · On`;
  }
  if (n === "cover")
    return r === "set_cover_position" && typeof a.position == "number" ? `${i} · ${a.position}%` : `${i} · ${r.replace(/_/g, " ")}`;
  if (n === "climate") {
    const o = [];
    return a.hvac_mode && o.push(String(a.hvac_mode)), typeof a.temperature == "number" && o.push(`${a.temperature}°`), o.length ? `${i} · ${o.join(" ")}` : `${i} · ${r}`;
  }
  if (n === "fan" && r === "set_percentage" && typeof a.percentage == "number")
    return `${i} · ${a.percentage}%`;
  if (n === "media_player")
    return r === "volume_set" && typeof a.volume_level == "number" ? `${i} · Vol ${Math.round(a.volume_level * 100)}%` : `${i} · ${r.replace("media_", "").replace(/_/g, " ")}`;
  if (n === "lock") {
    if (r === "lock") return `${i} · Lock`;
    if (r === "unlock") return `${i} · Unlock`;
  }
  return n === "scene" && r === "turn_on" ? `${i} · Activate` : n === "script" && r === "turn_on" ? `${i} · Run` : r === "turn_on" ? `${i} · On` : r === "turn_off" ? `${i} · Off` : r === "toggle" ? `${i} · Toggle` : s ? `${i} · ${t.service}` : t.service;
}
const Jt = /* @__PURE__ */ new Set([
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
function Yt(t) {
  const e = ae(t);
  if (!e || Jt.has(e))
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
        data: { temperature: 21 }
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
function _t(t) {
  if (!Array.isArray(t) || t.length < 3) return "#ffb347";
  const e = (s) => Math.max(0, Math.min(255, Number(s) || 0)).toString(16).padStart(2, "0");
  return `#${e(t[0])}${e(t[1])}${e(t[2])}`;
}
function xt(t) {
  const e = t.replace("#", "");
  return e.length !== 6 ? [255, 179, 71] : [
    parseInt(e.slice(0, 2), 16),
    parseInt(e.slice(2, 4), 16),
    parseInt(e.slice(4, 6), 16)
  ];
}
function Qt(t) {
  var i, n, r;
  const e = [];
  let s = 0;
  for (const a of t) {
    const [d, o] = a.service.split("."), c = { ...a.target || {} };
    if (!d || !o || d === "scene" || d === "script") {
      s += 1;
      continue;
    }
    if (o === "turn_on")
      e.push({ service: `${d}.turn_off`, target: c, data: {} });
    else if (o === "turn_off")
      e.push({ service: `${d}.turn_on`, target: c, data: {} });
    else if (o === "toggle")
      e.push({ service: `${d}.toggle`, target: c, data: {} });
    else if (d === "cover")
      if (o === "open_cover")
        e.push({ service: "cover.close_cover", target: c, data: {} });
      else if (o === "close_cover")
        e.push({ service: "cover.open_cover", target: c, data: {} });
      else if (o === "set_cover_position") {
        const p = Number(((i = a.data) == null ? void 0 : i.position) ?? 100);
        e.push({
          service: p > 0 ? "cover.close_cover" : "cover.open_cover",
          target: c,
          data: {}
        });
      } else
        s += 1;
    else if (d === "lock")
      o === "lock" ? e.push({ service: "lock.unlock", target: c, data: {} }) : o === "unlock" ? e.push({ service: "lock.lock", target: c, data: {} }) : s += 1;
    else if (d === "media_player")
      o === "media_play" ? e.push({ service: "media_player.media_pause", target: c, data: {} }) : o === "media_pause" ? e.push({ service: "media_player.media_play", target: c, data: {} }) : s += 1;
    else if (d === "fan" && o === "set_percentage") {
      const p = Number(((n = a.data) == null ? void 0 : n.percentage) ?? 50);
      e.push({
        service: p > 0 ? "fan.turn_off" : "fan.turn_on",
        target: c,
        data: {}
      });
    } else d === "climate" && (o === "set_temperature" || o === "set_hvac_mode") ? e.push({
      service: ((r = a.data) == null ? void 0 : r.hvac_mode) === "off" ? "climate.turn_on" : "climate.turn_off",
      target: c,
      data: {}
    }) : s += 1;
  }
  return { actions: e, skippedCount: s };
}
function ue(t) {
  if (Array.isArray(t))
    return t.map(ue);
  if (t !== null && typeof t == "object") {
    const e = {};
    for (const s of Object.keys(t).sort())
      e[s] = ue(t[s]);
    return e;
  }
  return t;
}
function Xt(t, e) {
  if (t.length !== e.length) return !1;
  for (let s = 0; s < t.length; s += 1) {
    const i = t[s], n = e[s];
    if (i.service !== n.service || JSON.stringify(ue(i.target || {})) !== JSON.stringify(ue(n.target || {})) || JSON.stringify(ue(i.data || {})) !== JSON.stringify(ue(n.data || {})))
      return !1;
  }
  return !0;
}
const lt = {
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
function y(t, e = 18) {
  if (typeof customElements < "u" && customElements.get("ha-icon"))
    return l`<ha-icon
      .icon=${t}
      style="--mdc-icon-size:${e}px; display:inline-flex; align-items:center; justify-content:center;"
    ></ha-icon>`;
  const s = lt[t] ?? lt["mdi:clock-outline"];
  return Ht`<svg
    viewBox="0 0 24 24"
    width="${e}"
    height="${e}"
    fill="currentColor"
    aria-hidden="true"
    style="display:inline-block; vertical-align:middle; flex-shrink:0;"
  ><path d="${s}"></path></svg>`;
}
function Le(t) {
  return t.toLowerCase().trim().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
}
async function wt(t) {
  if (!t) return !1;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText == "function")
      return await navigator.clipboard.writeText(t), !0;
  } catch {
  }
  try {
    const e = document.createElement("textarea");
    e.value = t, e.setAttribute("readonly", ""), e.style.position = "fixed", e.style.top = "-9999px", e.style.left = "-9999px", document.body.appendChild(e), e.select();
    const s = document.execCommand("copy");
    return document.body.removeChild(e), s;
  } catch {
    return !1;
  }
}
const Ie = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], es = ["M", "T", "W", "T", "F", "S", "S"], dt = [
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
function ts(t) {
  return dt.find((e) => e.value === t) ?? dt[5];
}
function ss(t) {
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
function ct(t, e) {
  return t === "dawn" ? e === "astronomical" ? "astronomical_dawn" : e === "nautical" ? "nautical_dawn" : "dawn" : t === "dusk" ? e === "astronomical" ? "astronomical_dusk" : e === "nautical" ? "nautical_dusk" : "dusk" : t;
}
function je(t) {
  if (!t) return "--:--";
  if (t.kind === "fixed")
    return t.time || "--:--";
  const e = ts(t.sun_event);
  return t.offset_minutes ? t.offset_minutes < 0 ? `${Math.abs(t.offset_minutes)}m before ${e.short}` : `${t.offset_minutes}m after ${e.short}` : e.short;
}
function Y(t) {
  if (!t) return "--:--";
  const e = t.match(/T(\d{2}):(\d{2})/);
  if (e) return `${e[1]}:${e[2]}`;
  const s = new Date(t);
  return Number.isNaN(s.getTime()) ? "--:--" : `${String(s.getHours()).padStart(2, "0")}:${String(s.getMinutes()).padStart(2, "0")}`;
}
function j(t, e) {
  if (!t) return "--:--";
  if (t.kind === "fixed")
    return t.time || Y(e);
  const s = je(t);
  return e ? `${s} · ${Y(e)}` : s;
}
function is(t) {
  const e = [...new Set(t)].sort((s, i) => s - i);
  return e.length === 7 ? "Every day" : e.join(",") === "0,1,2,3,4" ? "Weekdays" : e.join(",") === "5,6" ? "Weekends" : e.map((s) => Ie[s] ?? "?").join(", ");
}
function ns(t, e) {
  if (!t) return "No upcoming run";
  const s = new Date(t);
  if (Number.isNaN(s.getTime())) return "Unknown";
  const i = Y(t), n = e ? new Date(e) : /* @__PURE__ */ new Date(), r = t.slice(0, 10), a = (e || n.toISOString()).slice(0, 10);
  if (r === a) return `Today ${i}`;
  const d = new Date(n.getTime() + 864e5), o = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return r === o ? `Tomorrow ${i}` : `${s.toLocaleDateString(void 0, { weekday: "short" })} ${i}`;
}
function $e(t) {
  if (!t) return null;
  const e = t.match(/T(\d{2}):(\d{2})/);
  return e ? Number(e[1]) * 60 + Number(e[2]) : null;
}
function pt(t, e, s) {
  var r, a, d, o, c, p, u, h, f, _;
  const i = [], n = (e + 6) % 7;
  for (const x of t)
    for (const v of x.entries) {
      const $ = s.get(`${x.id}:${v.id}`);
      if (v.entry_type === "point") {
        if (!v.weekdays.includes(e)) continue;
        const I = ($ == null ? void 0 : $.next_at) ?? ($ == null ? void 0 : $.today_at), ee = ((r = v.at) == null ? void 0 : r.kind) === "fixed" && v.at.time ? Number(v.at.time.slice(0, 2)) * 60 + Number(v.at.time.slice(3, 5)) : $e(I);
        if (ee === null) continue;
        i.push({
          schedule: x,
          entry: v,
          weekday: e,
          startMin: ee,
          endMin: ee,
          isPoint: !0,
          startLabel: j(v.at, I),
          endLabel: "",
          hasSunStart: ((a = v.at) == null ? void 0 : a.kind) === "sun",
          hasSunEnd: !1,
          isActiveNow: !!($ != null && $.is_active_now)
        });
        continue;
      }
      const B = ($ == null ? void 0 : $.today_start) ?? ($ == null ? void 0 : $.next_start), R = ($ == null ? void 0 : $.today_end) ?? ($ == null ? void 0 : $.next_end), b = ((d = v.start) == null ? void 0 : d.kind) === "fixed" && v.start.time ? Number(v.start.time.slice(0, 2)) * 60 + Number(v.start.time.slice(3, 5)) : $e(B), w = ((o = v.end) == null ? void 0 : o.kind) === "fixed" && v.end.time ? Number(v.end.time.slice(0, 2)) * 60 + Number(v.end.time.slice(3, 5)) : $e(R);
      b === null || w === null || (v.weekdays.includes(e) && (v.crosses_midnight ? i.push({
        schedule: x,
        entry: v,
        weekday: e,
        startMin: b,
        endMin: 1440,
        isPoint: !1,
        startLabel: j(v.start, B),
        endLabel: j(v.end, R),
        hasSunStart: ((u = v.start) == null ? void 0 : u.kind) === "sun",
        hasSunEnd: ((h = v.end) == null ? void 0 : h.kind) === "sun",
        isActiveNow: !!($ != null && $.is_active_now)
      }) : b < w && i.push({
        schedule: x,
        entry: v,
        weekday: e,
        startMin: b,
        endMin: w,
        isPoint: !1,
        startLabel: j(v.start, B),
        endLabel: j(v.end, R),
        hasSunStart: ((c = v.start) == null ? void 0 : c.kind) === "sun",
        hasSunEnd: ((p = v.end) == null ? void 0 : p.kind) === "sun",
        isActiveNow: !!($ != null && $.is_active_now)
      })), v.crosses_midnight && v.weekdays.includes(n) && w > 0 && i.push({
        schedule: x,
        entry: v,
        weekday: e,
        startMin: 0,
        endMin: w,
        isPoint: !1,
        startLabel: j(v.start, B),
        endLabel: j(v.end, R),
        hasSunStart: ((f = v.start) == null ? void 0 : f.kind) === "sun",
        hasSunEnd: ((_ = v.end) == null ? void 0 : _.kind) === "sun",
        isActiveNow: !!($ != null && $.is_active_now)
      }));
    }
  return i.sort((x, v) => x.startMin - v.startMin);
}
var as = Object.defineProperty, rs = Object.getOwnPropertyDescriptor, be = (t, e, s, i) => {
  for (var n = i > 1 ? void 0 : i ? rs(e, s) : e, r = t.length - 1, a; r >= 0; r--)
    (a = t[r]) && (n = (i ? a(e, s, n) : a(n)) || n);
  return i && n && as(e, s, n), n;
};
let Q = class extends C {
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
    await wt(t) && (this.copiedEntity = !0, setTimeout(() => {
      this.copiedEntity = !1;
    }, 1500));
  }
  _collectIssues(t) {
    var o, c, p, u;
    const e = [...((o = t.runtime) == null ? void 0 : o.issues) || []], s = !!((c = this.hass) != null && c.states) && Object.keys(this.hass.states).length > 0, i = ((p = this.hass) == null ? void 0 : p.states) || {}, n = /* @__PURE__ */ new Set(), r = (h, f) => {
      !s || !h || i[h] || n.has(h) || (n.add(h), !e.some((_) => _.includes(`'${h}'`)) && e.push(
        `${f} '${h}' was renamed or removed — this schedule needs to be modified.`
      ));
    }, a = (h) => {
      var f, _;
      for (const x of h || [])
        for (const v of [(f = x.target) == null ? void 0 : f.entity_id, (_ = x.data) == null ? void 0 : _.entity_id])
          if (typeof v == "string")
            r(v, "Entity");
          else if (Array.isArray(v))
            for (const $ of v)
              typeof $ == "string" && r($, "Entity");
    }, d = (h) => {
      for (const f of h || [])
        (f.type === "state" || f.type === "numeric_state" || f.type === "zone") && f.entity_id && r(f.entity_id, "Condition entity"), f.type === "zone" && f.zone && f.zone.startsWith("zone.") && r(f.zone, "Zone");
    };
    t.area_id && ((u = this.hass) != null && u.areas) && Object.keys(this.hass.areas).length > 0 && !this.hass.areas[t.area_id] && !e.some((h) => h.includes(`'${t.area_id}'`)) && e.push(
      `Area '${t.area_id}' no longer exists — this schedule needs to be modified.`
    ), d(t.conditions);
    for (const h of t.entries || [])
      a(h.start_actions), a(h.end_actions), a(h.actions), d(h.start_conditions), d(h.end_conditions);
    return e;
  }
  _extractSharedActions(t) {
    var c, p, u;
    const e = t.entries || [], s = e.some((h) => h.entry_type === "window"), i = e.find(
      (h) => h.start_actions && h.start_actions.length > 0 || h.actions && h.actions.length > 0
    ), n = e.find(
      (h) => h.entry_type === "window" && h.end_actions && h.end_actions.length > 0
    ), r = i ? i.entry_type === "window" ? i.start_actions : i.actions : [], a = n ? n.end_actions : [], d = e.find(
      (h) => h.start_conditions && h.start_conditions.length > 0
    ), o = e.find(
      (h) => h.entry_type === "window" && h.end_conditions && h.end_conditions.length > 0
    );
    return {
      startActions: r,
      endActions: a,
      hasWindows: s,
      startConditionsCount: ((c = d == null ? void 0 : d.start_conditions) == null ? void 0 : c.length) || 0,
      endConditionsCount: ((p = o == null ? void 0 : o.end_conditions) == null ? void 0 : p.length) || 0,
      legacyGlobalConditionsCount: ((u = t.conditions) == null ? void 0 : u.length) || 0
    };
  }
  _renderActionChips(t, e, s = !1) {
    return l`
      <div class="chips">
        ${t.slice(0, 3).map(
      (i) => l`<span class="pill">${Ze(i, this.hass)}</span>`
    )}
        ${t.length > 3 ? l`<span class="pill">+${t.length - 3} more</span>` : ""}
        ${e > 0 ? l`<span class="pill pill-cond ${s ? "pill-warn" : ""}">
              ${e} condition${e > 1 ? "s" : ""}
            </span>` : ""}
      </div>
    `;
  }
  render() {
    var $, B, R;
    const t = this.schedule, e = t.runtime, s = !!(e != null && e.is_active), i = new Map(
      ((e == null ? void 0 : e.resolved_entries) || []).map((b) => [b.entry_id, b])
    ), {
      startActions: n,
      endActions: r,
      hasWindows: a,
      startConditionsCount: d,
      endConditionsCount: o,
      legacyGlobalConditionsCount: c
    } = this._extractSharedActions(t), p = n.length > 0 || d > 0, u = r.length > 0 || o > 0, h = t.binary_sensor_entity_id || "", f = this._collectIssues(t), _ = (e == null ? void 0 : e.last_run_status) === "failed", x = (e == null ? void 0 : e.last_run_error) || "One or more actions failed to run.", v = f.length > 0 || _;
    return l`
      <article
        class="card ${s ? "active" : ""} ${v ? "has-issue" : ""} ${t.enabled ? "" : "disabled"}"
      >
        <div class="head">
          <div class="title-wrap">
            <div class="icon-badge">${y(t.icon || "mdi:calendar-clock", 20)}</div>
            <div style="min-width:0;">
              <div class="name">${t.name}</div>
              <div class="sub">
                ${s ? l`<span class="pill pill-active">Active Now</span>` : l`<span>${ns(e == null ? void 0 : e.next_trigger, this.nowIso)}</span>`}
                ${t.group ? l`<span>· ${t.group}</span>` : ""}
              </div>
            </div>
          </div>

          <label class="toggle-switch" title="Enable / Disable schedule">
            <input
              type="checkbox"
              .checked=${t.enabled}
              ?disabled=${!(($ = this.permissions) != null && $.can_toggle)}
              @change=${(b) => this._dispatch("toggle-schedule", {
      scheduleId: t.id,
      enabled: b.target.checked
    })}
            />
            <span class="toggle-slider"></span>
          </label>
        </div>

        ${v ? l`
              <div class="issue-banner" role="alert">
                ${_ ? l`
                      <div class="issue-item">
                        ${y("mdi:alert-circle-outline", 15)}
                        <span><strong>Last run failed:</strong> ${x}</span>
                      </div>
                    ` : ""}
                ${f.map(
      (b) => l`
                    <div class="issue-item">
                      ${y("mdi:alert-circle-outline", 15)}
                      <span>${b}</span>
                    </div>
                  `
    )}
              </div>
            ` : ""}

        <div class="entries">
          ${t.entries.map((b) => {
      var te, de, ce;
      const w = i.get(b.id), I = ((te = b.start) == null ? void 0 : te.kind) === "sun" || ((de = b.end) == null ? void 0 : de.kind) === "sun" || ((ce = b.at) == null ? void 0 : ce.kind) === "sun", ee = b.entry_type === "window" ? `${j(b.start, (w == null ? void 0 : w.next_start) ?? (w == null ? void 0 : w.today_start))} → ${j(b.end, (w == null ? void 0 : w.next_end) ?? (w == null ? void 0 : w.today_end))}` : `At ${j(b.at, (w == null ? void 0 : w.next_at) ?? (w == null ? void 0 : w.today_at))}`;
      return l`
              <div class="entry-row">
                <span class="pill ${I ? "pill-sun" : ""}">
                  ${y(I ? "mdi:weather-sunset" : "mdi:clock-outline", 13)}
                  ${ee}
                </span>
                <span style="color:var(--cs-text-muted);">
                  ${is(b.weekdays)}
                  ${w != null && w.skipped_today ? " · Skipped today (inverted)" : ""}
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
                          ${a ? "Start" : "Action"}
                        </span>
                        ${this._renderActionChips(
      n,
      d,
      !!(e && !e.conditions_met)
    )}
                      </div>
                    ` : ""}
                ${u ? l`
                      <div class="action-group">
                        <span class="phase-tag phase-end">End</span>
                        ${this._renderActionChips(r, o)}
                      </div>
                    ` : ""}
              </div>
            ` : ""}

        ${c > 0 || t.tags.length > 0 ? l`
              <div class="chips">
                ${c > 0 ? l`<span class="pill ${e && !e.conditions_met ? "pill-warn" : ""}">
                      ${c} condition${c > 1 ? "s" : ""}
                    </span>` : ""}
                ${t.tags.map((b) => l`<span class="pill">#${b}</span>`)}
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
              ${(B = this.permissions) != null && B.can_edit ? "Edit" : "View"}
            </button>
            ${(R = this.permissions) != null && R.can_edit ? (() => {
      const b = n.length > 0 || r.length > 0;
      return l`
                    <button
                      type="button"
                      class="btn btn-icon btn-sm"
                      ?disabled=${!b}
                      title=${b ? "Run actions now" : "No actions configured"}
                      @click=${() => this._dispatch("run-schedule-now", {
        schedule: t,
        startActions: n,
        endActions: r,
        hasWindows: a
      })}
                    >
                      ${y("mdi:play", 14)}
                    </button>
                    <button
                      type="button"
                      class="btn btn-icon btn-sm btn-danger"
                      title="Delete"
                      @click=${() => this._dispatch("delete-schedule", t)}
                    >
                      ${y("mdi:delete", 14)}
                    </button>
                  `;
    })() : ""}
          </div>
        </div>
      </article>
    `;
  }
};
Q.styles = [
  V,
  z`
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
be([
  m({ attribute: !1 })
], Q.prototype, "schedule", 2);
be([
  m({ attribute: !1 })
], Q.prototype, "permissions", 2);
be([
  m({ attribute: !1 })
], Q.prototype, "hass", 2);
be([
  m({ type: String })
], Q.prototype, "nowIso", 2);
be([
  g()
], Q.prototype, "copiedEntity", 2);
Q = be([
  F("cs-schedule-card")
], Q);
function K(t) {
  if (t instanceof Error && t.message)
    return t.message;
  if (typeof t == "string" && t.trim())
    return t;
  if (t && typeof t == "object") {
    const s = t;
    if (typeof s.message == "string" && s.message.trim())
      return s.message;
    if (typeof s.error == "string" && s.error.trim())
      return s.error;
    if (typeof s.code == "string" && s.code.trim())
      return s.code;
    try {
      const i = JSON.stringify(t);
      if (i && i !== "{}")
        return i;
    } catch {
    }
  }
  const e = String(t || "An unexpected error occurred.");
  return e === "[object Object]" ? "An unexpected error occurred." : e;
}
var os = Object.defineProperty, ls = Object.getOwnPropertyDescriptor, Z = (t, e, s, i) => {
  for (var n = i > 1 ? void 0 : i ? ls(e, s) : e, r = t.length - 1, a; r >= 0; r--)
    (a = t[r]) && (n = (i ? a(e, s, n) : a(n)) || n);
  return i && n && os(e, s, n), n;
};
const ds = {
  light: "mdi:lightbulb",
  switch: "mdi:power-plug",
  cover: "mdi:blinds",
  climate: "mdi:thermostat",
  fan: "mdi:fan",
  media_player: "mdi:television",
  person: "mdi:shield-account",
  sun: "mdi:white-balance-sunny"
};
let P = class extends C {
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
    var i;
    const t = ((i = this.hass) == null ? void 0 : i.states) || {}, e = this.query.trim().toLowerCase();
    return Object.keys(t).map((n) => ({
      entity_id: n,
      name: Se(this.hass, n),
      domain: ae(n)
    })).filter((n) => e ? n.name.toLowerCase().includes(e) || n.entity_id.toLowerCase().includes(e) : !0).sort((n, r) => n.name.localeCompare(r.name) || n.entity_id.localeCompare(r.entity_id)).slice(0, 100);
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
    const t = this._getMatches(), e = this.open ? this.query : this.clearOnSelect ? this.query : this.value ? `${Se(this.hass, this.value)} (${this.value})` : "";
    return l`
      <div class="input-wrap">
        <span class="input-icon">${y("mdi:magnify", 15)}</span>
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
          @input=${(s) => {
      this.query = s.target.value, this.open = !0, this.highlightIdx = 0;
    }}
          @keydown=${(s) => this._onKeyDown(s, t)}
        />
        <span class="chevron">
          ${y(this.open ? "mdi:chevron-up" : "mdi:chevron-down", 15)}
        </span>
      </div>

      ${this.open && !this.disabled ? l`
            <div class="dropdown" role="listbox">
              ${t.length === 0 ? l`<div class="empty">No matching entities found</div>` : t.map(
      (s, i) => l`
                      <button
                        type="button"
                        class="option ${i === this.highlightIdx ? "highlighted" : ""} ${!this.clearOnSelect && s.entity_id === this.value ? "selected" : ""}"
                        @click=${() => {
        this._pick(s.entity_id);
      }}
                      >
                        ${y(ds[s.domain] || "mdi:clock-outline", 17)}
                        <span class="opt-text">
                          <span class="opt-name">${s.name}</span>
                          <span class="opt-id">${s.entity_id}</span>
                        </span>
                      </button>
                    `
    )}
            </div>
          ` : ""}
    `;
  }
};
P.styles = [
  V,
  z`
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
Z([
  m({ attribute: !1 })
], P.prototype, "hass", 2);
Z([
  m({ type: String })
], P.prototype, "value", 2);
Z([
  m({ type: String })
], P.prototype, "placeholder", 2);
Z([
  m({ type: Boolean })
], P.prototype, "clearOnSelect", 2);
Z([
  m({ type: Boolean })
], P.prototype, "disabled", 2);
Z([
  g()
], P.prototype, "open", 2);
Z([
  g()
], P.prototype, "query", 2);
Z([
  g()
], P.prototype, "highlightIdx", 2);
P = Z([
  F("cs-entity-picker")
], P);
var cs = Object.defineProperty, ps = Object.getOwnPropertyDescriptor, U = (t, e, s, i) => {
  for (var n = i > 1 ? void 0 : i ? ps(e, s) : e, r = t.length - 1, a; r >= 0; r--)
    (a = t[r]) && (n = (i ? a(e, s, n) : a(n)) || n);
  return i && n && cs(e, s, n), n;
};
let N = class extends C {
  constructor() {
    super(...arguments), this.actions = [], this.title = "Actions", this.subtitle = "", this.disabled = !1, this.advancedOpen = {}, this.testFeedback = "";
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
    const e = Yt(t), s = this.actions.length;
    e.service || (this.advancedOpen = { ...this.advancedOpen, [s]: !0 }), this._emit([...this.actions, e]);
  }
  _addGenericAction() {
    const t = this.actions.length;
    this.advancedOpen = { ...this.advancedOpen, [t]: !0 }, this._emit([
      ...this.actions,
      { service: "", target: {}, data: {} }
    ]);
  }
  _toggleAutofillOpposites(t, e) {
    if (this.advancedOpen = {}, e) {
      this._emit([]);
      return;
    }
    this._emit(t);
  }
  _updateAt(t, e) {
    const s = [...this.actions];
    s[t] = e, this._emit(s);
  }
  _removeAt(t) {
    this.advancedOpen = {}, this._emit(this.actions.filter((e, s) => s !== t));
  }
  _move(t, e) {
    const s = t + e;
    if (s < 0 || s >= this.actions.length) return;
    this.advancedOpen = {};
    const i = [...this.actions], [n] = i.splice(t, 1);
    i.splice(s, 0, n), this._emit(i);
  }
  async _runTest() {
    if (!(!this.api || this.actions.length === 0)) {
      this.testFeedback = "Running actions...";
      try {
        const t = await this.api.testActions(this.actions);
        this.testFeedback = t.success ? "Actions executed successfully." : `Completed with error: ${t.error}`;
      } catch (t) {
        this.testFeedback = `Error: ${K(t)}`;
      }
    }
  }
  _renderSmartControls(t, e) {
    const s = Re(t), i = ae(s) || t.service.split(".")[0];
    if (!!this.advancedOpen[e] || !t.service)
      return this._renderGenericControls(t, e);
    if (i === "light") {
      const o = t.service === "light.turn_off" ? "off" : t.service === "light.toggle" ? "toggle" : "on", c = t.data.brightness_pct !== void 0 || t.data.brightness !== void 0, p = typeof t.data.brightness_pct == "number" ? t.data.brightness_pct : typeof t.data.brightness == "number" ? Math.round(t.data.brightness / 255 * 100) : 80, u = typeof t.data.color_temp_kelvin == "number" ? t.data.color_temp_kelvin : typeof t.data.kelvin == "number" ? t.data.kelvin : 2700, h = t.data.color_temp_kelvin !== void 0 || t.data.kelvin !== void 0, f = Array.isArray(t.data.rgb_color);
      return l`
        <div class="controls-grid">
          <div class="control-box">
            <label class="field-label">State</label>
            <select
              class="select"
              .value=${o}
              ?disabled=${this.disabled}
              @change=${(_) => {
        const x = _.target.value;
        x === "off" ? this._updateAt(e, {
          ...t,
          service: "light.turn_off",
          data: {}
        }) : x === "toggle" ? this._updateAt(e, {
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
              <option value="on" ?selected=${o === "on"}>Turn On</option>
              <option value="off" ?selected=${o === "off"}>Turn Off</option>
              <option value="toggle" ?selected=${o === "toggle"}>Toggle</option>
            </select>
          </div>

          ${o === "on" ? l`
                <div class="control-box">
                  <div class="control-box-head">
                    <label class="toggle-label">
                      <input
                        type="checkbox"
                        .checked=${c}
                        ?disabled=${this.disabled}
                        @change=${(_) => {
        const x = _.target.checked, v = { ...t.data };
        delete v.brightness, x ? v.brightness_pct = p : delete v.brightness_pct, this._updateAt(e, { ...t, data: v });
      }}
                      />
                      <span>Set Brightness</span>
                    </label>
                    ${c ? l`<span class="range-val">${p}%</span>` : ""}
                  </div>
                  ${c ? l`
                        <div class="range-row">
                          <input
                            type="range"
                            min="1"
                            max="100"
                            .value=${String(p)}
                            ?disabled=${this.disabled}
                            @input=${(_) => {
        const x = Number(_.target.value), v = {
          ...t.data,
          brightness_pct: x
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
                        @change=${(_) => {
        const x = _.target.checked, v = { ...t.data };
        delete v.kelvin, x ? (delete v.rgb_color, v.color_temp_kelvin = u) : delete v.color_temp_kelvin, this._updateAt(e, { ...t, data: v });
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
                            @input=${(_) => {
        const x = Number(_.target.value), v = {
          ...t.data,
          color_temp_kelvin: x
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
                        .checked=${f}
                        ?disabled=${this.disabled}
                        @change=${(_) => {
        const x = _.target.checked, v = { ...t.data };
        x ? (delete v.color_temp_kelvin, delete v.kelvin, v.rgb_color = [255, 180, 90]) : delete v.rgb_color, this._updateAt(e, { ...t, data: v });
      }}
                      />
                      <span>RGB Color</span>
                    </label>
                  </div>
                  ${f ? l`
                        <div class="range-row">
                          <input
                            type="color"
                            .value=${_t(t.data.rgb_color)}
                            ?disabled=${this.disabled}
                            @input=${(_) => {
        const x = _.target.value;
        this._updateAt(e, {
          ...t,
          data: { ...t.data, rgb_color: xt(x) }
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
    if (i === "cover") {
      const o = typeof t.data.position == "number" ? t.data.position : 100, c = [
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
              .value=${c}
              ?disabled=${this.disabled}
              @change=${(p) => {
        const u = p.target.value;
        this._updateAt(e, {
          ...t,
          service: u,
          data: u === "cover.set_cover_position" ? { position: o } : {}
        });
      }}
            >
              <option value="cover.open_cover" ?selected=${c === "cover.open_cover"}>Open</option>
              <option value="cover.close_cover" ?selected=${c === "cover.close_cover"}>Close</option>
              <option value="cover.set_cover_position" ?selected=${c === "cover.set_cover_position"}>Set Position %</option>
            </select>
          </div>
          ${c === "cover.set_cover_position" ? l`
                <div class="control-box">
                  <div class="control-box-head">
                    <label class="field-label" style="margin:0;">Position</label>
                    <span class="range-val">${o}%</span>
                  </div>
                  <div class="range-row">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      .value=${String(o)}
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
    if (i === "climate") {
      const o = typeof t.data.temperature == "number" ? t.data.temperature : 21, c = String(t.data.hvac_mode || "heat");
      return l`
        <div class="controls-grid">
          <div class="control-box">
            <label class="field-label">HVAC Mode</label>
            <select
              class="select"
              .value=${c}
              ?disabled=${this.disabled}
              @change=${(p) => this._updateAt(e, {
        ...t,
        service: "climate.set_temperature",
        data: {
          ...t.data,
          hvac_mode: p.target.value,
          temperature: o
        }
      })}
            >
              <option value="heat" ?selected=${c === "heat"}>Heat</option>
              <option value="cool" ?selected=${c === "cool"}>Cool</option>
              <option value="heat_cool" ?selected=${c === "heat_cool"}>Auto / Heat-Cool</option>
              <option value="off" ?selected=${c === "off"}>Off</option>
            </select>
          </div>
          <div class="control-box">
            <label class="field-label">Target Temp</label>
            <input
              class="input"
              type="number"
              step="0.5"
              .value=${String(o)}
              ?disabled=${this.disabled}
              @change=${(p) => this._updateAt(e, {
        ...t,
        service: "climate.set_temperature",
        data: {
          ...t.data,
          temperature: Number(p.target.value)
        }
      })}
            />
          </div>
        </div>
      `;
    }
    if (i === "fan") {
      const o = ["fan.turn_on", "fan.turn_off", "fan.set_percentage"].includes(
        t.service
      ) ? t.service : "fan.turn_on", c = typeof t.data.percentage == "number" ? t.data.percentage : 50;
      return l`
        <div class="controls-grid">
          <div class="control-box">
            <label class="field-label">Fan Action</label>
            <select
              class="select"
              .value=${o}
              ?disabled=${this.disabled}
              @change=${(p) => {
        const u = p.target.value;
        this._updateAt(e, {
          ...t,
          service: u,
          data: u === "fan.set_percentage" ? { percentage: c } : {}
        });
      }}
            >
              <option value="fan.turn_on" ?selected=${o === "fan.turn_on"}>Turn On</option>
              <option value="fan.turn_off" ?selected=${o === "fan.turn_off"}>Turn Off</option>
              <option value="fan.set_percentage" ?selected=${o === "fan.set_percentage"}>Set Speed %</option>
            </select>
          </div>
          ${o === "fan.set_percentage" ? l`
                <div class="control-box">
                  <div class="control-box-head">
                    <label class="field-label" style="margin:0;">Speed</label>
                    <span class="range-val">${c}%</span>
                  </div>
                  <div class="range-row">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      .value=${String(c)}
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
    if (i === "media_player") {
      const o = [
        "media_player.turn_on",
        "media_player.turn_off",
        "media_player.media_play",
        "media_player.media_pause",
        "media_player.volume_set"
      ].includes(t.service) ? t.service : "media_player.turn_on", c = Math.round(Number(t.data.volume_level ?? 0.4) * 100);
      return l`
        <div class="controls-grid">
          <div class="control-box">
            <label class="field-label">Media Action</label>
            <select
              class="select"
              .value=${o}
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
              <option value="media_player.turn_on" ?selected=${o === "media_player.turn_on"}>Turn On</option>
              <option value="media_player.turn_off" ?selected=${o === "media_player.turn_off"}>Turn Off</option>
              <option value="media_player.media_play" ?selected=${o === "media_player.media_play"}>Play</option>
              <option value="media_player.media_pause" ?selected=${o === "media_player.media_pause"}>Pause</option>
              <option value="media_player.volume_set" ?selected=${o === "media_player.volume_set"}>Set Volume</option>
            </select>
          </div>
          ${o === "media_player.volume_set" ? l`
                <div class="control-box">
                  <div class="control-box-head">
                    <label class="field-label" style="margin:0;">Volume</label>
                    <span class="range-val">${c}%</span>
                  </div>
                  <div class="range-row">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      .value=${String(c)}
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
    if (i === "lock") {
      const o = t.service === "lock.unlock" ? "lock.unlock" : "lock.lock";
      return l`
        <div class="controls-grid">
          <div class="control-box">
            <label class="field-label">Lock Action</label>
            <select
              class="select"
              .value=${o}
              ?disabled=${this.disabled}
              @change=${(c) => this._updateAt(e, {
        ...t,
        service: c.target.value
      })}
            >
              <option value="lock.lock" ?selected=${o === "lock.lock"}>Lock</option>
              <option value="lock.unlock" ?selected=${o === "lock.unlock"}>Unlock</option>
            </select>
          </div>
        </div>
      `;
    }
    if (i === "scene" || i === "script") {
      const o = `${i}.turn_on`;
      return l`
        <div class="controls-grid">
          <div class="control-box">
            <label class="field-label">Action</label>
            <select
              class="select"
              .value=${o}
              ?disabled=${this.disabled}
              @change=${(c) => this._updateAt(e, {
        ...t,
        service: c.target.value
      })}
            >
              <option value=${o} selected>
                ${i === "scene" ? "Activate Scene" : "Run Script"}
              </option>
            </select>
          </div>
        </div>
      `;
    }
    const r = i || "homeassistant", a = [
      { value: `${r}.turn_on`, label: "Turn On" },
      { value: `${r}.turn_off`, label: "Turn Off" },
      { value: `${r}.toggle`, label: "Toggle" }
    ];
    return a.some((o) => o.value === t.service) ? l`
      <div class="controls-grid">
        <div class="control-box">
          <label class="field-label">Action</label>
          <select
            class="select"
            .value=${t.service}
            ?disabled=${this.disabled}
            @change=${(o) => this._updateAt(e, {
      ...t,
      service: o.target.value
    })}
          >
            ${a.map(
      (o) => l`<option value=${o.value} ?selected=${t.service === o.value}>
                  ${o.label}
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
            @change=${(s) => this._updateAt(e, {
      ...t,
      service: s.target.value.trim()
    })}
          />
        </div>
        <div>
          <label class="field-label">Target Entity ID</label>
          <input
            class="input"
            placeholder="optional entity_id"
            .value=${Re(t)}
            ?disabled=${this.disabled}
            @change=${(s) => {
      const i = s.target.value.trim();
      this._updateAt(e, {
        ...t,
        target: i ? { entity_id: i } : {}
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
          @change=${(s) => {
      try {
        const i = JSON.parse(s.target.value || "{}");
        this._updateAt(e, { ...t, data: i });
      } catch {
      }
    }}
        ></textarea>
      </div>
    `;
  }
  render() {
    const e = !this.disabled && Array.isArray(this.oppositeSourceActions) && this.oppositeSourceActions.length > 0 ? Qt(this.oppositeSourceActions).actions : [], s = e.length > 0 && Xt(this.actions, e);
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
                    class="btn btn-sm ${s ? "btn-autofill-active" : ""}"
                    aria-pressed=${s ? "true" : "false"}
                    title=${s ? "Clear auto-filled opposite actions" : "Fill with the opposite of Start Actions"}
                    @click=${() => this._toggleAutofillOpposites(e, s)}
                  >
                    ${y("mdi:auto-fix", 14)} Auto-fill Opposites
                  </button>
                ` : ""}
            ${this.actions.length > 0 && this.api && !this.disabled ? l`
                  <button type="button" class="btn btn-sm" @click=${this._runTest}>
                    ${y("mdi:play", 14)} Test Now
                  </button>
                ` : ""}
          </div>
        </div>

        ${this.actions.map(
      (i, n) => l`
            <div class="action-item">
              <div class="action-top">
                <strong style="font-size:13px;">${Ze(i, this.hass)}</strong>
                <div style="display:flex; gap:4px;">
                  <button
                    type="button"
                    class="btn btn-sm"
                    @click=${() => this.advancedOpen = {
        ...this.advancedOpen,
        [n]: !this.advancedOpen[n]
      }}
                  >
                    ${this.advancedOpen[n] ? "Smart UI" : "Raw"}
                  </button>
                  <button
                    type="button"
                    class="btn btn-icon btn-sm"
                    title="Move up"
                    ?disabled=${this.disabled || n === 0}
                    @click=${() => this._move(n, -1)}
                  >
                    ${y("mdi:chevron-up", 14)}
                  </button>
                  <button
                    type="button"
                    class="btn btn-icon btn-sm"
                    title="Move down"
                    ?disabled=${this.disabled || n === this.actions.length - 1}
                    @click=${() => this._move(n, 1)}
                  >
                    ${y("mdi:chevron-down", 14)}
                  </button>
                  <button
                    type="button"
                    class="btn btn-icon btn-sm btn-danger"
                    title="Remove action"
                    ?disabled=${this.disabled}
                    @click=${() => this._removeAt(n)}
                  >
                    ${y("mdi:delete", 14)}
                  </button>
                </div>
              </div>
              ${this._renderSmartControls(i, n)}
            </div>
          `
    )}

        ${this.disabled ? "" : l`
              <div class="add-bar">
                <cs-entity-picker
                  .hass=${this.hass}
                  .clearOnSelect=${!0}
                  placeholder="Search entity by name or ID to add..."
                  @entity-selected=${(i) => this._addEntityAction(i.detail)}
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
N.styles = [
  V,
  z`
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
U([
  m({ type: Array })
], N.prototype, "actions", 2);
U([
  m({ type: String })
], N.prototype, "title", 2);
U([
  m({ type: String })
], N.prototype, "subtitle", 2);
U([
  m({ attribute: !1 })
], N.prototype, "hass", 2);
U([
  m({ attribute: !1 })
], N.prototype, "api", 2);
U([
  m({ type: Boolean })
], N.prototype, "disabled", 2);
U([
  m({ type: Array })
], N.prototype, "oppositeSourceActions", 2);
U([
  g()
], N.prototype, "advancedOpen", 2);
U([
  g()
], N.prototype, "testFeedback", 2);
N = U([
  F("cs-action-builder")
], N);
var us = Object.defineProperty, hs = Object.getOwnPropertyDescriptor, ge = (t, e, s, i) => {
  for (var n = i > 1 ? void 0 : i ? hs(e, s) : e, r = t.length - 1, a; r >= 0; r--)
    (a = t[r]) && (n = (i ? a(e, s, n) : a(n)) || n);
  return i && n && us(e, s, n), n;
};
const vs = { area: {} };
let ut = !1;
function Ve() {
  return typeof customElements > "u" ? "fallback" : customElements.get("ha-area-picker") ? "ha-area-picker" : customElements.get("ha-selector") ? "ha-selector" : "fallback";
}
async function bs() {
  var t, e, s;
  if (!(ut || Ve() !== "fallback")) {
    ut = !0;
    try {
      const i = window;
      if (typeof i.loadCardHelpers != "function") return;
      const n = await i.loadCardHelpers(), r = await ((t = n == null ? void 0 : n.createCardElement) == null ? void 0 : t.call(n, { type: "area", area: "" }));
      await ((s = (e = r == null ? void 0 : r.constructor) == null ? void 0 : e.getConfigElement) == null ? void 0 : s.call(e));
    } catch {
    }
  }
}
let X = class extends C {
  constructor() {
    super(...arguments), this.value = "", this.areas = [], this.disabled = !1, this.nativeMode = Ve();
  }
  connectedCallback() {
    super.connectedCallback();
    const t = Ve();
    t !== this.nativeMode && (this.nativeMode = t), typeof customElements < "u" && typeof customElements.whenDefined == "function" && (this.nativeMode !== "ha-area-picker" && customElements.whenDefined("ha-area-picker").then(() => {
      this.nativeMode = "ha-area-picker";
    }), this.nativeMode === "fallback" && (customElements.whenDefined("ha-selector").then(() => {
      this.nativeMode === "fallback" && (this.nativeMode = "ha-selector");
    }), bs()));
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
    var s;
    if (this.nativeMode === "ha-area-picker")
      return l`
        <ha-area-picker
          .hass=${this.hass}
          .value=${this.value || ""}
          .disabled=${this.disabled}
          @value-changed=${(i) => {
        var n;
        i.stopPropagation(), this._emit(((n = i.detail) == null ? void 0 : n.value) || null);
      }}
        ></ha-area-picker>
      `;
    if (this.nativeMode === "ha-selector")
      return l`
        <ha-selector
          .hass=${this.hass}
          .selector=${vs}
          .value=${this.value || void 0}
          .disabled=${this.disabled}
          .required=${!1}
          @value-changed=${(i) => {
        var n;
        i.stopPropagation(), this._emit(((n = i.detail) == null ? void 0 : n.value) || null);
      }}
        ></ha-selector>
      `;
    const t = this.areas.length ? this.areas : Object.values(((s = this.hass) == null ? void 0 : s.areas) || {}).sort(
      (i, n) => i.name.localeCompare(n.name)
    ), e = this.value || "";
    return l`
      <select
        class="select"
        .value=${e}
        ?disabled=${this.disabled}
        @change=${(i) => this._emit(i.target.value || null)}
      >
        <option value="" ?selected=${e === ""}>None</option>
        ${t.map(
      (i) => l`<option value=${i.area_id} ?selected=${e === i.area_id}>
              ${i.name}
            </option>`
    )}
      </select>
    `;
  }
};
X.styles = [
  V,
  z`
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
  m({ attribute: !1 })
], X.prototype, "hass", 2);
ge([
  m({ type: String })
], X.prototype, "value", 2);
ge([
  m({ type: Array })
], X.prototype, "areas", 2);
ge([
  m({ type: Boolean })
], X.prototype, "disabled", 2);
ge([
  g()
], X.prototype, "nativeMode", 2);
X = ge([
  F("cs-area-picker")
], X);
const gs = /* @__PURE__ */ new Set([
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
function _e(t, e) {
  var i, n, r, a;
  const s = ae(t || void 0);
  if (!s) return null;
  if (gs.has(s))
    return [
      { value: "on", label: "On" },
      { value: "off", label: "Off" }
    ];
  if (s === "cover")
    return [
      { value: "open", label: "Open" },
      { value: "closed", label: "Closed" },
      { value: "opening", label: "Opening" },
      { value: "closing", label: "Closing" }
    ];
  if (s === "climate")
    return [
      { value: "heat", label: "Heat" },
      { value: "cool", label: "Cool" },
      { value: "heat_cool", label: "Auto / Heat-Cool" },
      { value: "auto", label: "Auto" },
      { value: "dry", label: "Dry" },
      { value: "fan_only", label: "Fan Only" },
      { value: "off", label: "Off" }
    ];
  if (s === "media_player")
    return [
      { value: "playing", label: "Playing" },
      { value: "paused", label: "Paused" },
      { value: "idle", label: "Idle" },
      { value: "on", label: "On" },
      { value: "off", label: "Off" },
      { value: "standby", label: "Standby" }
    ];
  if (s === "lock")
    return [
      { value: "locked", label: "Locked" },
      { value: "unlocked", label: "Unlocked" }
    ];
  if (s === "person" || s === "device_tracker") {
    const d = [
      { value: "home", label: "Home" },
      { value: "not_home", label: "Away (not_home)" }
    ], o = /* @__PURE__ */ new Set(["home", "not_home"]);
    for (const [c, p] of Object.entries((e == null ? void 0 : e.states) || {})) {
      if (!c.startsWith("zone.")) continue;
      const u = c.slice(5), h = typeof ((i = p.attributes) == null ? void 0 : i.friendly_name) == "string" && p.attributes.friendly_name.trim() ? p.attributes.friendly_name.trim() : u, f = h.toLowerCase() === "home" ? "home" : h;
      o.has(f.toLowerCase()) || (o.add(f.toLowerCase()), d.push({ value: f, label: h }));
    }
    return d;
  }
  if (s === "vacuum")
    return [
      { value: "cleaning", label: "Cleaning" },
      { value: "docked", label: "Docked" },
      { value: "paused", label: "Paused" },
      { value: "idle", label: "Idle" },
      { value: "returning", label: "Returning" }
    ];
  if (s === "alarm_control_panel")
    return [
      { value: "disarmed", label: "Disarmed" },
      { value: "armed_home", label: "Armed Home" },
      { value: "armed_away", label: "Armed Away" },
      { value: "armed_night", label: "Armed Night" },
      { value: "triggered", label: "Triggered" }
    ];
  if (s === "sun")
    return [
      { value: "above_horizon", label: "Above Horizon (Day)" },
      { value: "below_horizon", label: "Below Horizon (Night)" }
    ];
  if (s === "select" || s === "input_select") {
    const d = t ? (a = (r = (n = e == null ? void 0 : e.states) == null ? void 0 : n[t]) == null ? void 0 : r.attributes) == null ? void 0 : a.options : void 0;
    if (Array.isArray(d) && d.length > 0) {
      const o = d.filter((c) => typeof c == "string");
      if (o.length > 0)
        return o.map((c) => ({ value: c, label: c }));
    }
    return null;
  }
  return null;
}
function Be(t, e) {
  var n, r;
  const s = _e(t, e);
  if (s && s.length > 0)
    return s[0].value;
  const i = t ? (r = (n = e == null ? void 0 : e.states) == null ? void 0 : n[t]) == null ? void 0 : r.state : void 0;
  return i && i !== "unavailable" && i !== "unknown" ? i : "on";
}
function ms(t) {
  if (!t) return [];
  const e = [];
  return typeof t.brightness_pct == "number" && e.push(`${t.brightness_pct}%`), typeof t.color_temp_kelvin == "number" ? e.push(`${t.color_temp_kelvin}K`) : typeof t.kelvin == "number" && e.push(`${t.kelvin}K`), Array.isArray(t.rgb_color) && e.push(`RGB(${t.rgb_color.join(",")})`), typeof t.current_position == "number" ? e.push(`${t.current_position}%`) : typeof t.position == "number" && e.push(`${t.position}%`), typeof t.temperature == "number" && e.push(`${t.temperature}°`), typeof t.percentage == "number" && e.push(`${t.percentage}%`), typeof t.volume_level == "number" && e.push(`Vol ${Math.round(t.volume_level * 100)}%`), e;
}
function fs(t, e) {
  if (t.type === "sun")
    return t.sun_state === "above_horizon" ? "Sun · Above Horizon" : "Sun · Below Horizon";
  const s = t.entity_id ? Se(e, t.entity_id) : "Select entity";
  if (t.type === "zone") {
    const n = t.zone || "home", r = n.startsWith("zone.") ? Se(e, n) : n;
    return `${s} · In ${r}`;
  }
  if (t.type === "numeric_state") {
    const n = [];
    return t.above !== null && t.above !== void 0 && n.push(`> ${t.above}`), t.below !== null && t.below !== void 0 && n.push(`< ${t.below}`), n.length ? `${s} · ${n.join(" & ")}` : `${s} · Numeric`;
  }
  const i = [];
  if (t.state) {
    const n = _e(t.entity_id, e), r = n == null ? void 0 : n.find((d) => d.value === t.state), a = r ? r.label : t.state;
    i.push(t.attribute ? `${t.attribute}=${a}` : a);
  }
  return t.not_state && i.push(`≠ ${t.not_state}`), i.push(...ms(t.attributes)), i.length ? `${s} · ${i.join(" · ")}` : `${s} · Any state`;
}
var ys = Object.defineProperty, $s = Object.getOwnPropertyDescriptor, H = (t, e, s, i) => {
  for (var n = i > 1 ? void 0 : i ? $s(e, s) : e, r = t.length - 1, a; r >= 0; r--)
    (a = t[r]) && (n = (i ? a(e, s, n) : a(n)) || n);
  return i && n && ys(e, s, n), n;
};
let M = class extends C {
  constructor() {
    super(...arguments), this.conditions = [], this.mode = "all", this.affectsBinarySensor = !1, this.title = "Conditions", this.subtitle = "", this.showBinarySensorOption = !0, this.collapsible = !1, this.disabled = !1, this.rawOpen = {};
  }
  _emit(t, e = this.mode, s = this.affectsBinarySensor) {
    this.dispatchEvent(
      new CustomEvent("conditions-changed", {
        detail: { conditions: t, mode: e, affectsBinarySensor: s },
        bubbles: !0,
        composed: !0
      })
    );
  }
  _addCondition() {
    var s;
    const t = Object.keys(((s = this.hass) == null ? void 0 : s.states) || {}).sort(), e = t.find((i) => _e(i, this.hass) !== null) || t[0] || "person.alex";
    this._emit([
      ...this.conditions,
      {
        type: "state",
        entity_id: e,
        state: Be(e, this.hass),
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
    const s = this.conditions.map((i, n) => n === t ? { ...i, ...e } : i);
    this._emit(s);
  }
  _remove(t) {
    this.rawOpen = {}, this._emit(this.conditions.filter((e, s) => s !== t));
  }
  _renderAttributeControls(t, e) {
    const s = ae(t.entity_id || void 0), i = t.attributes || {}, n = t.state || "";
    if (s === "light" && n === "on") {
      const r = typeof i.brightness_pct == "number", a = r ? Number(i.brightness_pct) : 80, d = typeof i.color_temp_kelvin == "number" || typeof i.kelvin == "number", o = typeof i.color_temp_kelvin == "number" ? i.color_temp_kelvin : typeof i.kelvin == "number" ? i.kelvin : 2700, c = Array.isArray(i.rgb_color);
      return l`
        <div class="control-box">
          <div class="control-box-head">
            <label class="toggle-label">
              <input
                type="checkbox"
                .checked=${r}
                ?disabled=${this.disabled}
                @change=${(p) => {
        const u = p.target.checked, h = { ...i };
        u ? h.brightness_pct = a : delete h.brightness_pct, this._update(e, { attributes: h });
      }}
              />
              <span>Brightness</span>
            </label>
            ${r ? l`<span class="range-val">${a}%</span>` : ""}
          </div>
          ${r ? l`
                <div class="range-row">
                  <input
                    type="range"
                    min="1"
                    max="100"
                    .value=${String(a)}
                    ?disabled=${this.disabled}
                    @input=${(p) => this._update(e, {
        attributes: {
          ...i,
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
                .checked=${d}
                ?disabled=${this.disabled}
                @change=${(p) => {
        const u = p.target.checked, h = { ...i };
        delete h.kelvin, u ? (delete h.rgb_color, h.color_temp_kelvin = o) : delete h.color_temp_kelvin, this._update(e, { attributes: h });
      }}
              />
              <span>Color Temp</span>
            </label>
            ${d ? l`<span class="range-val">${o}K</span>` : ""}
          </div>
          ${d ? l`
                <div class="range-row">
                  <input
                    type="range"
                    min="2000"
                    max="6500"
                    step="100"
                    .value=${String(o)}
                    ?disabled=${this.disabled}
                    @input=${(p) => {
        const u = {
          ...i,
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
                .checked=${c}
                ?disabled=${this.disabled}
                @change=${(p) => {
        const u = p.target.checked, h = { ...i };
        u ? (delete h.color_temp_kelvin, delete h.kelvin, h.rgb_color = [255, 180, 90]) : delete h.rgb_color, this._update(e, { attributes: h });
      }}
              />
              <span>RGB Color</span>
            </label>
          </div>
          ${c ? l`
                <div class="range-row">
                  <input
                    type="color"
                    .value=${_t(i.rgb_color)}
                    ?disabled=${this.disabled}
                    @input=${(p) => this._update(e, {
        attributes: {
          ...i,
          rgb_color: xt(p.target.value)
        }
      })}
                  />
                </div>
              ` : ""}
        </div>
      `;
    }
    if (s === "cover" && n === "open") {
      const r = typeof i.current_position == "number" || typeof i.position == "number", a = typeof i.current_position == "number" ? i.current_position : typeof i.position == "number" ? i.position : 100;
      return l`
        <div class="control-box">
          <div class="control-box-head">
            <label class="toggle-label">
              <input
                type="checkbox"
                .checked=${r}
                ?disabled=${this.disabled}
                @change=${(d) => {
        const o = d.target.checked, c = { ...i };
        delete c.position, o ? c.current_position = a : delete c.current_position, this._update(e, { attributes: c });
      }}
              />
              <span>Position</span>
            </label>
            ${r ? l`<span class="range-val">${a}%</span>` : ""}
          </div>
          ${r ? l`
                <div class="range-row">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    .value=${String(a)}
                    ?disabled=${this.disabled}
                    @input=${(d) => {
        const o = {
          ...i,
          current_position: Number(d.target.value)
        };
        delete o.position, this._update(e, { attributes: o });
      }}
                  />
                </div>
              ` : ""}
        </div>
      `;
    }
    if (s === "climate" && n !== "off") {
      const r = typeof i.temperature == "number", a = r ? Number(i.temperature) : 21;
      return l`
        <div class="control-box">
          <div class="control-box-head">
            <label class="toggle-label">
              <input
                type="checkbox"
                .checked=${r}
                ?disabled=${this.disabled}
                @change=${(d) => {
        const o = d.target.checked, c = { ...i };
        o ? c.temperature = a : delete c.temperature, this._update(e, { attributes: c });
      }}
              />
              <span>Target Temp</span>
            </label>
          </div>
          ${r ? l`
                <input
                  class="input"
                  type="number"
                  step="0.5"
                  .value=${String(a)}
                  ?disabled=${this.disabled}
                  @change=${(d) => this._update(e, {
        attributes: {
          ...i,
          temperature: Number(d.target.value)
        }
      })}
                />
              ` : ""}
        </div>
      `;
    }
    if (s === "fan" && n === "on") {
      const r = typeof i.percentage == "number", a = r ? Number(i.percentage) : 50;
      return l`
        <div class="control-box">
          <div class="control-box-head">
            <label class="toggle-label">
              <input
                type="checkbox"
                .checked=${r}
                ?disabled=${this.disabled}
                @change=${(d) => {
        const o = d.target.checked, c = { ...i };
        o ? c.percentage = a : delete c.percentage, this._update(e, { attributes: c });
      }}
              />
              <span>Speed</span>
            </label>
            ${r ? l`<span class="range-val">${a}%</span>` : ""}
          </div>
          ${r ? l`
                <div class="range-row">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    .value=${String(a)}
                    ?disabled=${this.disabled}
                    @input=${(d) => this._update(e, {
        attributes: {
          ...i,
          percentage: Number(d.target.value)
        }
      })}
                  />
                </div>
              ` : ""}
        </div>
      `;
    }
    if (s === "media_player" && n !== "off") {
      const r = typeof i.volume_level == "number", a = Math.round(Number(r ? i.volume_level : 0.4) * 100);
      return l`
        <div class="control-box">
          <div class="control-box-head">
            <label class="toggle-label">
              <input
                type="checkbox"
                .checked=${r}
                ?disabled=${this.disabled}
                @change=${(d) => {
        const o = d.target.checked, c = { ...i };
        o ? c.volume_level = a / 100 : delete c.volume_level, this._update(e, { attributes: c });
      }}
              />
              <span>Volume</span>
            </label>
            ${r ? l`<span class="range-val">${a}%</span>` : ""}
          </div>
          ${r ? l`
                <div class="range-row">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    .value=${String(a)}
                    ?disabled=${this.disabled}
                    @input=${(d) => this._update(e, {
        attributes: {
          ...i,
          volume_level: Number(d.target.value) / 100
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
            @change=${(s) => this._update(e, {
      entity_id: s.target.value.trim() || null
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
            @change=${(s) => this._update(e, {
      state: s.target.value || null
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
            @change=${(s) => this._update(e, {
      not_state: s.target.value || null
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
            @change=${(s) => this._update(e, {
      attribute: s.target.value.trim() || null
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
          @change=${(s) => {
      try {
        const i = JSON.parse(s.target.value || "{}");
        i && typeof i == "object" && !Array.isArray(i) && this._update(e, { attributes: i });
      } catch {
      }
    }}
        ></textarea>
      </div>
    `;
  }
  render() {
    var s;
    const e = Object.keys(((s = this.hass) == null ? void 0 : s.states) || {}).sort().filter((i) => i.startsWith("zone."));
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
                    @change=${(i) => this._emit(
      this.conditions,
      i.target.value
    )}
                  >
                    <option value="all" ?selected=${this.mode === "all"}>Match ALL (AND)</option>
                    <option value="any" ?selected=${this.mode === "any"}>Match ANY (OR)</option>
                  </select>
                ` : ""}
          </div>
          ${this.disabled ? "" : l`
                <button type="button" class="btn btn-sm" @click=${this._addCondition}>
                  ${y("mdi:plus", 14)} Add Condition
                </button>
              `}
        </div>

        ${this.conditions.length === 0 && !this.collapsible ? l`<div style="font-size:12px; color:var(--cs-text-muted); margin-top:8px;">
              No conditions set — actions always run at scheduled times.
            </div>` : ""}

        ${this.conditions.map((i, n) => {
      var c;
      const r = i.type === "state" ? _e(i.entity_id, this.hass) : null, a = r !== null && !i.not_state && !i.attribute && (!i.state || r.some((p) => p.value === i.state)), d = !!this.rawOpen[n] || !a, o = i.state && (r != null && r.some((p) => p.value === i.state)) ? i.state : ((c = r == null ? void 0 : r[0]) == null ? void 0 : c.value) || "";
      return l`
            <div class="cond-card">
              <div class="cond-top">
                <strong style="font-size:13px;">${fs(i, this.hass)}</strong>
                <div class="cond-top-controls">
                  <select
                    class="select"
                    style="width:auto;"
                    .value=${i.type}
                    ?disabled=${this.disabled}
                    @change=${(p) => {
        const u = p.target.value;
        u === "sun" ? this._update(n, {
          type: u,
          sun_state: i.sun_state || "below_horizon"
        }) : u === "zone" ? this._update(n, {
          type: u,
          zone: i.zone || "home"
        }) : u === "state" ? this._update(n, {
          type: u,
          state: i.state || Be(i.entity_id, this.hass)
        }) : this._update(n, { type: u });
      }}
                  >
                    <option value="state" ?selected=${i.type === "state"}>Entity State</option>
                    <option value="numeric_state" ?selected=${i.type === "numeric_state"}>Numeric Threshold</option>
                    <option value="zone" ?selected=${i.type === "zone"}>Person / Zone</option>
                    <option value="sun" ?selected=${i.type === "sun"}>Sun Elevation</option>
                  </select>

                  ${i.type === "state" && r !== null && !this.disabled ? l`
                        <button
                          type="button"
                          class="btn btn-sm"
                          @click=${() => {
        if (d) {
          this.rawOpen = { ...this.rawOpen, [n]: !1 };
          const p = i.state && r.some((u) => u.value === i.state) ? i.state : r[0].value;
          this._update(n, {
            not_state: null,
            attribute: null,
            state: p
          });
        } else
          this.rawOpen = { ...this.rawOpen, [n]: !0 };
      }}
                        >
                          ${d ? "Smart UI" : "Raw"}
                        </button>
                      ` : ""}

                  <button
                    type="button"
                    class="btn btn-icon btn-sm btn-danger"
                    title="Remove condition"
                    ?disabled=${this.disabled}
                    @click=${() => this._remove(n)}
                  >
                    ${y("mdi:delete", 14)}
                  </button>
                </div>
              </div>

              ${i.type === "state" ? d ? this._renderRawStateControls(i, n) : l`
                      <div style="margin-bottom:8px;">
                        <label class="field-label">Entity</label>
                        <cs-entity-picker
                          .hass=${this.hass}
                          .value=${i.entity_id || ""}
                          .clearOnSelect=${!1}
                          .disabled=${this.disabled}
                          placeholder="Search entity..."
                          @entity-selected=${(p) => {
        const u = p.detail, h = ae(i.entity_id || void 0), f = ae(u), _ = _e(u, this.hass), x = !!i.state && (!_ || _.some((v) => v.value === i.state));
        h !== f || !x ? this._update(n, {
          entity_id: u,
          state: Be(u, this.hass),
          attributes: {},
          not_state: null,
          attribute: null
        }) : this._update(n, { entity_id: u });
      }}
                        ></cs-entity-picker>
                      </div>

                      <div class="controls-grid">
                        <div class="control-box">
                          <label class="field-label">Required State</label>
                          <select
                            class="select"
                            .value=${o}
                            ?disabled=${this.disabled}
                            @change=${(p) => {
        const u = p.target.value, h = u === "off" || u === "closed";
        this._update(n, {
          state: u,
          ...h ? { attributes: {} } : {}
        });
      }}
                          >
                            ${r.map(
        (p) => l`
                                <option
                                  value=${p.value}
                                  ?selected=${o === p.value}
                                >
                                  ${p.label}
                                </option>
                              `
      )}
                          </select>
                        </div>

                        ${this._renderAttributeControls(i, n)}
                      </div>
                    ` : l`
                    <div class="grid">
                      ${i.type !== "sun" ? l`
                            <div>
                              <label class="field-label">Entity</label>
                              <cs-entity-picker
                                .hass=${this.hass}
                                .value=${i.entity_id || ""}
                                .clearOnSelect=${!1}
                                .disabled=${this.disabled}
                                placeholder="Search entity..."
                                @entity-selected=${(p) => this._update(n, { entity_id: p.detail })}
                              ></cs-entity-picker>
                            </div>
                          ` : ""}

                      ${i.type === "numeric_state" ? l`
                            <div>
                              <label class="field-label">Above</label>
                              <input
                                class="input"
                                type="number"
                                .value=${i.above !== null ? String(i.above) : ""}
                                ?disabled=${this.disabled}
                                @change=${(p) => {
        const u = p.target.value;
        this._update(n, { above: u === "" ? null : Number(u) });
      }}
                              />
                            </div>
                            <div>
                              <label class="field-label">Below</label>
                              <input
                                class="input"
                                type="number"
                                .value=${i.below !== null ? String(i.below) : ""}
                                ?disabled=${this.disabled}
                                @change=${(p) => {
        const u = p.target.value;
        this._update(n, { below: u === "" ? null : Number(u) });
      }}
                              />
                            </div>
                          ` : ""}

                      ${i.type === "zone" ? l`
                            <div>
                              <label class="field-label">Zone</label>
                              <select
                                class="select"
                                .value=${i.zone || "home"}
                                ?disabled=${this.disabled}
                                @change=${(p) => this._update(n, {
        zone: p.target.value
      })}
                              >
                                <option value="home" ?selected=${(i.zone || "home") === "home"}>home</option>
                                <option value="not_home" ?selected=${i.zone === "not_home"}>not_home</option>
                                ${e.map(
        (p) => l`<option value=${p} ?selected=${i.zone === p}>${p}</option>`
      )}
                              </select>
                            </div>
                          ` : ""}

                      ${i.type === "sun" ? l`
                            <div>
                              <label class="field-label">Sun State</label>
                              <select
                                class="select"
                                .value=${i.sun_state || "below_horizon"}
                                ?disabled=${this.disabled}
                                @change=${(p) => this._update(n, {
        sun_state: p.target.value
      })}
                              >
                                <option
                                  value="below_horizon"
                                  ?selected=${(i.sun_state || "below_horizon") === "below_horizon"}
                                >
                                  Below Horizon (Night)
                                </option>
                                <option
                                  value="above_horizon"
                                  ?selected=${i.sun_state === "above_horizon"}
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
                  @change=${(i) => this._emit(
      this.conditions,
      this.mode,
      i.target.checked
    )}
                />
                <span>Also hold <code>binary_sensor</code> OFF when conditions aren't met</span>
              </label>
            ` : ""}
      </div>
    `;
  }
};
M.styles = [
  V,
  z`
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
      @media (max-width: 520px) {
        .controls-grid {
          grid-template-columns: 1fr;
        }
      }
    `
];
H([
  m({ type: Array })
], M.prototype, "conditions", 2);
H([
  m({ type: String })
], M.prototype, "mode", 2);
H([
  m({ type: Boolean })
], M.prototype, "affectsBinarySensor", 2);
H([
  m({ type: String })
], M.prototype, "title", 2);
H([
  m({ type: String })
], M.prototype, "subtitle", 2);
H([
  m({ type: Boolean })
], M.prototype, "showBinarySensorOption", 2);
H([
  m({ type: Boolean })
], M.prototype, "collapsible", 2);
H([
  m({ attribute: !1 })
], M.prototype, "hass", 2);
H([
  m({ type: Boolean })
], M.prototype, "disabled", 2);
H([
  g()
], M.prototype, "rawOpen", 2);
M = H([
  F("cs-condition-builder")
], M);
var _s = Object.defineProperty, xs = Object.getOwnPropertyDescriptor, oe = (t, e, s, i) => {
  for (var n = i > 1 ? void 0 : i ? xs(e, s) : e, r = t.length - 1, a; r >= 0; r--)
    (a = t[r]) && (n = (i ? a(e, s, n) : a(n)) || n);
  return i && n && _s(e, s, n), n;
};
const ht = [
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
], ws = /^[a-z0-9_-]+:[a-z0-9_-]+$/i;
let G = class extends C {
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
    var i;
    if (this.haPickerReady)
      return l`
        <ha-icon-picker
          .hass=${this.hass}
          .value=${this.value || "mdi:calendar-clock"}
          .disabled=${this.disabled}
          @value-changed=${(n) => {
        var r;
        n.stopPropagation(), (r = n.detail) != null && r.value && this._emit(n.detail.value);
      }}
        ></ha-icon-picker>
      `;
    const t = this.search.trim().toLowerCase(), e = ht.filter(
      (n) => !t || n.label.toLowerCase().includes(t) || n.icon.toLowerCase().includes(t)
    ), s = ws.test(t) ? t : "";
    return l`
      <button
        type="button"
        class="trigger"
        ?disabled=${this.disabled}
        @click=${() => this.open = !this.open}
      >
        <span class="trigger-main">
          ${y(this.value || "mdi:calendar-clock", 18)}
          <span class="trigger-text">
            ${((i = ht.find((n) => n.icon === this.value)) == null ? void 0 : i.label) || this.value || "mdi:calendar-clock"}
          </span>
        </span>
        ${y(this.open ? "mdi:chevron-up" : "mdi:chevron-down", 16)}
      </button>

      ${this.open ? l`
            <div class="popover">
              <input
                class="input"
                placeholder="Search icons or type prefix:name..."
                .value=${this.search}
                @input=${(n) => this.search = n.target.value}
              />

              ${s ? l`
                    <button
                      type="button"
                      class="btn btn-sm"
                      @click=${() => this._select(s)}
                    >
                      ${y(s, 16)} Use "${s}"
                    </button>
                  ` : ""}

              <div class="grid">
                ${e.map(
      (n) => l`
                    <button
                      type="button"
                      class="icon-tile ${this.value === n.icon ? "selected" : ""}"
                      title=${n.icon}
                      @click=${() => this._select(n.icon)}
                    >
                      ${y(n.icon, 20)}
                      <span>${n.label}</span>
                    </button>
                  `
    )}
              </div>
            </div>
          ` : ""}
    `;
  }
};
G.styles = [
  V,
  z`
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
oe([
  m({ attribute: !1 })
], G.prototype, "hass", 2);
oe([
  m({ type: String })
], G.prototype, "value", 2);
oe([
  m({ type: Boolean })
], G.prototype, "disabled", 2);
oe([
  g()
], G.prototype, "open", 2);
oe([
  g()
], G.prototype, "search", 2);
oe([
  g()
], G.prototype, "haPickerReady", 2);
G = oe([
  F("cs-icon-picker")
], G);
var ks = Object.defineProperty, Ss = Object.getOwnPropertyDescriptor, L = (t, e, s, i) => {
  for (var n = i > 1 ? void 0 : i ? Ss(e, s) : e, r = t.length - 1, a; r >= 0; r--)
    (a = t[r]) && (n = (i ? a(e, s, n) : a(n)) || n);
  return i && n && ks(e, s, n), n;
};
const As = [
  { value: "dawn", label: "Dawn" },
  { value: "sunrise", label: "Sunrise" },
  { value: "solar_noon", label: "Solar Noon" },
  { value: "sunset", label: "Sunset" },
  { value: "dusk", label: "Dusk" },
  { value: "solar_midnight", label: "Solar Midnight" }
], Es = [
  { value: "civil", label: "Civil" },
  { value: "nautical", label: "Nautical" },
  { value: "astronomical", label: "Astronomical" }
], Os = Array.from({ length: 24 }, (t, e) => String(e).padStart(2, "0")), Cs = Array.from({ length: 60 }, (t, e) => String(e).padStart(2, "0")), Ms = ["00", "15", "30", "45"];
let T = class extends C {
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
      t == null || t.forEach((s) => {
        s.scrollIntoView({ block: "center" });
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
    const s = Number.isNaN(t) ? 0 : Math.max(0, Math.min(720, Math.round(t)));
    this.offsetDirection = e, this.lastOffsetDirection = e;
    const i = s === 0 ? 0 : e === "before" ? -s : s;
    this.lastOffsetMinutes = i, this._emit({ ...this.value, offset_minutes: i });
  }
  _isCoarsePointer() {
    return typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(pointer: coarse)").matches;
  }
  _setFixedParts(t, e) {
    const s = `${t}:${e}`;
    this.lastFixedTime = s, this._emit({ ...this.value, kind: "fixed", time: s });
  }
  _renderFixedInput() {
    const t = this.value.time || "08:00", [e = "08", s = "00"] = t.split(":");
    return this._isCoarsePointer() ? l`
        <input
          class="input native-time"
          type="time"
          .value=${t}
          ?disabled=${this.disabled}
          @click=${(i) => {
      var r;
      const n = i.currentTarget;
      (r = n.showPicker) == null || r.call(n);
    }}
          @change=${(i) => {
      const n = i.target.value || "08:00";
      this.lastFixedTime = n, this._emit({ ...this.value, kind: "fixed", time: n });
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
          ${y("mdi:clock-outline", 18)}
        </button>

        ${this.wheelOpen && !this.disabled ? l`
              <div class="wheel-popover">
                <div class="wheel-cols">
                  <div>
                    <div class="wheel-col-title">Hour</div>
                    <div class="wheel-drum">
                      ${Os.map(
      (i) => l`
                          <button
                            type="button"
                            class="wheel-opt ${i === e ? "selected" : ""}"
                            @click=${() => this._setFixedParts(i, s)}
                          >
                            ${i}
                          </button>
                        `
    )}
                    </div>
                  </div>
                  <div>
                    <div class="wheel-col-title">Minute</div>
                    <div class="wheel-drum">
                      ${Cs.map(
      (i) => l`
                          <button
                            type="button"
                            class="wheel-opt ${i === s ? "selected" : ""}"
                            @click=${() => this._setFixedParts(e, i)}
                          >
                            ${i}
                          </button>
                        `
    )}
                    </div>
                  </div>
                </div>

                <div class="quick-mins">
                  ${Ms.map(
      (i) => l`
                      <button
                        type="button"
                        class="btn btn-sm ${i === s ? "btn-primary" : ""}"
                        @click=${() => this._setFixedParts(e, i)}
                      >
                        :${i}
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
    const t = this.value.kind === "sun", { category: e, twilight: s } = ss(this.value.sun_event), i = e === "dawn" || e === "dusk", n = Math.abs(this.value.offset_minutes ?? 0), r = n === 0 ? `At exact ${je(this.value)}` : je(this.value);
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
                <div style=${i ? "" : "grid-column: 1 / -1;"}>
                  <label class="field-label">Sun Event</label>
                  <select
                    class="select"
                    .value=${e}
                    ?disabled=${this.disabled}
                    @change=${(a) => {
      const d = a.target.value, o = ct(d, s);
      this.lastSunEvent = o, this._emit({
        ...this.value,
        kind: "sun",
        sun_event: o
      });
    }}
                  >
                    ${As.map(
      (a) => l`<option value=${a.value} ?selected=${a.value === e}>
                          ${a.label}
                        </option>`
    )}
                  </select>
                </div>

                ${i ? l`
                      <div>
                        <label class="field-label">Twilight Type</label>
                        <select
                          class="select"
                          .value=${s}
                          ?disabled=${this.disabled}
                          @change=${(a) => {
      const d = a.target.value, o = ct(e, d);
      this.lastSunEvent = o, this._emit({
        ...this.value,
        kind: "sun",
        sun_event: o
      });
    }}
                        >
                          ${Es.map(
      (a) => l`<option value=${a.value} ?selected=${a.value === s}>
                                ${a.label}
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
                    .value=${String(n)}
                    ?disabled=${this.disabled}
                    @change=${(a) => {
      const d = parseInt(
        a.target.value || "0",
        10
      );
      this._applyOffset(d, this.offsetDirection);
    }}
                  />
                </div>

                <div>
                  <label class="field-label">Timing</label>
                  <select
                    class="select"
                    .value=${this.offsetDirection}
                    ?disabled=${this.disabled}
                    @change=${(a) => {
      const d = a.target.value;
      this._applyOffset(n, d);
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
                  ${y("mdi:weather-sunset", 14)}
                  <span>${r}</span>
                  ${this.previewNext ? l`<span>· Next: <strong>${Y(this.previewNext)}</strong></span>
                        ${this.previewToday ? l`<span>(Today ${Y(this.previewToday)})</span>` : ""}` : ""}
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
                          @change=${(a) => this._emit({
      ...this.value,
      clamp_min: a.target.value || null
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
                          @change=${(a) => this._emit({
      ...this.value,
      clamp_max: a.target.value || null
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
T.styles = [
  V,
  z`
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
L([
  m({ type: Object })
], T.prototype, "value", 2);
L([
  m({ type: Array })
], T.prototype, "weekdays", 2);
L([
  m({ type: String })
], T.prototype, "label", 2);
L([
  m({ attribute: !1 })
], T.prototype, "api", 2);
L([
  m({ type: Boolean })
], T.prototype, "disabled", 2);
L([
  g()
], T.prototype, "previewNext", 2);
L([
  g()
], T.prototype, "previewToday", 2);
L([
  g()
], T.prototype, "showBounds", 2);
L([
  g()
], T.prototype, "offsetDirection", 2);
L([
  g()
], T.prototype, "wheelOpen", 2);
T = L([
  F("cs-time-spec-picker")
], T);
var Ts = Object.defineProperty, Ds = Object.getOwnPropertyDescriptor, S = (t, e, s, i) => {
  for (var n = i > 1 ? void 0 : i ? Ds(e, s) : e, r = t.length - 1, a; r >= 0; r--)
    (a = t[r]) && (n = (i ? a(e, s, n) : a(n)) || n);
  return i && n && Ts(e, s, n), n;
};
function Oe(t = "window") {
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
function D(t) {
  return JSON.parse(JSON.stringify(t));
}
function Ns(t) {
  var e, s;
  return t.entry_type !== "window" || t.crosses_midnight || ((e = t.start) == null ? void 0 : e.kind) !== "fixed" || ((s = t.end) == null ? void 0 : s.kind) !== "fixed" || !t.start.time || !t.end.time ? !1 : t.start.time >= t.end.time;
}
let k = class extends C {
  constructor() {
    super(...arguments), this.schedule = null, this.existingGroups = [], this.availableAreas = [], this.readOnly = !1, this.draft = {}, this.sharedStartActions = [], this.sharedEndActions = [], this.sharedStartConditions = [], this.sharedStartConditionMode = "all", this.sharedEndConditions = [], this.sharedEndConditionMode = "all", this.tagsText = "", this.saving = !1, this.errorMsg = "", this.copiedId = "", this.customGroups = [], this.creatingGroup = !1, this.newGroupName = "", this.currentBinarySensorId = "", this.currentSwitchId = "", this.renameModalOpen = !1, this.pendingEntityRename = !1, this.duplicating = !1, this.infoMsg = "", this.initialFingerprint = "";
  }
  willUpdate(t) {
    if (t.has("schedule")) {
      if (this.schedule) {
        const e = D(this.schedule);
        this.draft = e, this.tagsText = (e.tags || []).join(", "), this.currentBinarySensorId = e.binary_sensor_entity_id || "", this.currentSwitchId = e.switch_entity_id || "";
        const s = e.entries || [], i = s.find(
          (d) => d.start_actions && d.start_actions.length > 0 || d.actions && d.actions.length > 0
        ), n = s.find(
          (d) => d.entry_type === "window" && d.end_actions && d.end_actions.length > 0
        ), r = s.find(
          (d) => d.start_conditions && d.start_conditions.length > 0
        ), a = s.find(
          (d) => d.entry_type === "window" && d.end_conditions && d.end_conditions.length > 0
        );
        this.sharedStartActions = i ? D(
          i.entry_type === "window" ? i.start_actions : i.actions
        ) : [], this.sharedEndActions = n ? D(n.end_actions) : [], this.sharedStartConditions = r ? D(r.start_conditions || []) : [], this.sharedStartConditionMode = (r == null ? void 0 : r.start_condition_mode) || "all", this.sharedEndConditions = a ? D(a.end_conditions || []) : [], this.sharedEndConditionMode = (a == null ? void 0 : a.end_condition_mode) || "all";
      } else
        this.draft = {
          name: "",
          icon: "mdi:calendar-clock",
          enabled: !0,
          group: "",
          tags: [],
          area_id: null,
          entries: [Oe("window")],
          conditions: [],
          condition_mode: "all",
          condition_affects_binary_sensor: !1
        }, this.sharedStartActions = [], this.sharedEndActions = [], this.sharedStartConditions = [], this.sharedStartConditionMode = "all", this.sharedEndConditions = [], this.sharedEndConditionMode = "all", this.tagsText = "", this.currentBinarySensorId = "", this.currentSwitchId = "";
      this.customGroups = [], this.creatingGroup = !1, this.newGroupName = "", this.renameModalOpen = !1, this.pendingEntityRename = !1, this.duplicating = !1, this.errorMsg = "", this.infoMsg = "", this.initialFingerprint = this._computeDraftFingerprint();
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
    const t = Le((this.draft.name || "").trim());
    if (!t) return !1;
    const e = `binary_sensor.${t}_active`, s = `switch.${t}_enabled`;
    return !!(this.currentBinarySensorId && this.currentBinarySensorId !== e || this.currentSwitchId && this.currentSwitchId !== s);
  }
  _hasUnsavedChanges() {
    return this.pendingEntityRename && this._hasNameEntityMismatch() ? !0 : this._computeDraftFingerprint() !== this.initialFingerprint;
  }
  _close() {
    this.dispatchEvent(new CustomEvent("close", { bubbles: !0, composed: !0 }));
  }
  _updateEntry(t, e) {
    const s = [...this.draft.entries || []];
    s[t] = { ...s[t], ...e }, this.draft = { ...this.draft, entries: s };
  }
  _toggleWeekday(t, e) {
    const s = (this.draft.entries || [])[t], i = new Set(s.weekdays);
    if (i.has(e)) {
      if (i.size === 1) return;
      i.delete(e);
    } else
      i.add(e);
    this._updateEntry(t, { weekdays: [...i].sort((n, r) => n - r) });
  }
  _setEntryType(t, e) {
    const s = (this.draft.entries || [])[t];
    if (s.entry_type === e) return;
    const i = Oe(e);
    this._updateEntry(t, {
      ...i,
      id: s.id,
      label: s.label,
      weekdays: s.weekdays
    });
  }
  _confirmNewGroup() {
    const t = this.newGroupName.trim();
    t && (this.customGroups.includes(t) || (this.customGroups = [...this.customGroups, t]), this.draft = { ...this.draft, group: t }, this.newGroupName = "", this.creatingGroup = !1);
  }
  async _save() {
    var a, d;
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
      (o) => !o.service || !/^[a-z0-9_]+\.[a-z0-9_]+$/.test(o.service)
    )) {
      this.errorMsg = "Every added action must specify a valid service (formatted as domain.service).";
      return;
    }
    const i = e.map((o) => o.entry_type === "window" ? {
      ...o,
      start_actions: D(this.sharedStartActions),
      end_actions: D(this.sharedEndActions),
      actions: [],
      start_conditions: D(this.sharedStartConditions),
      start_condition_mode: this.sharedStartConditionMode,
      end_conditions: D(this.sharedEndConditions),
      end_condition_mode: this.sharedEndConditionMode
    } : {
      ...o,
      actions: D(this.sharedStartActions),
      start_actions: [],
      end_actions: [],
      start_conditions: D(this.sharedStartConditions),
      start_condition_mode: this.sharedStartConditionMode,
      end_conditions: [],
      end_condition_mode: "all"
    }), n = this.tagsText.split(",").map((o) => o.trim()).filter(Boolean), r = {
      name: t,
      icon: this.draft.icon || "mdi:calendar-clock",
      enabled: this.draft.enabled ?? !0,
      group: (this.draft.group || "").trim(),
      tags: n,
      area_id: this.draft.area_id || null,
      entries: i,
      conditions: [],
      condition_mode: "all",
      condition_affects_binary_sensor: !1
    };
    this.saving = !0, this.errorMsg = "", this.infoMsg = "";
    try {
      let o = (a = this.schedule) != null && a.id ? await this.api.updateSchedule(this.schedule.id, r) : await this.api.createSchedule(r);
      if ((d = this.schedule) != null && d.id && this.pendingEntityRename && this._hasNameEntityMismatch()) {
        const c = await this.api.renameEntities(this.schedule.id, t);
        c.snapshot && (o = c.snapshot);
      }
      this.dispatchEvent(
        new CustomEvent("saved", { detail: o, bubbles: !0, composed: !0 })
      ), this._close();
    } catch (o) {
      this.errorMsg = K(o);
    } finally {
      this.saving = !1;
    }
  }
  async _copyText(t) {
    await wt(t) && (this.copiedId = t, setTimeout(() => this.copiedId = "", 1500));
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
    const t = D(this.schedule);
    delete t.id, delete t.runtime, delete t.binary_sensor_entity_id, delete t.switch_entity_id, t.name = `${t.name} (Copy)`, this.duplicating = !0, this.errorMsg = "", this.infoMsg = "";
    try {
      const s = await this.api.createSchedule(t);
      this.dispatchEvent(
        new CustomEvent("snapshot-updated", {
          detail: s,
          bubbles: !0,
          composed: !0
        })
      ), this._hasUnsavedChanges() ? this.infoMsg = `Duplicated as "${t.name}". You still have unsaved changes here — click Save Schedule to keep them.` : this._close();
    } catch (s) {
      this.errorMsg = K(s);
    } finally {
      this.duplicating = !1;
    }
  }
  render() {
    var a, d;
    const t = this.draft.entries || [], e = t.some((o) => o.entry_type === "window"), s = this.availableAreas.length ? this.availableAreas : Object.values(((a = this.hass) == null ? void 0 : a.areas) || {}).sort(
      (o, c) => o.name.localeCompare(c.name)
    ), i = [
      .../* @__PURE__ */ new Set([
        ...this.existingGroups,
        ...this.customGroups,
        ...this.draft.group ? [this.draft.group] : []
      ])
    ].filter(Boolean).sort((o, c) => o.localeCompare(c)), n = this.draft.group || "", r = this.draft.area_id || "";
    return l`
      <div class="backdrop" @click=${(o) => o.target === o.currentTarget && this._close()}>
        <div class="drawer" role="dialog" aria-label="Schedule Editor">
          <div class="drawer-header">
            <div style="display:flex; align-items:center; gap:8px;">
              ${y(this.draft.icon || "mdi:calendar-clock", 22)}
              <strong style="font-size:16px;">
                ${this.schedule ? "Edit Schedule" : "Create Schedule"}
              </strong>
            </div>
            <button type="button" class="btn btn-icon" @click=${this._close}>
              ${y("mdi:close", 18)}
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
                  @input=${(o) => this.draft = { ...this.draft, name: o.target.value }}
                />
              </div>
              <div>
                <label class="field-label">Icon</label>
                <cs-icon-picker
                  .hass=${this.hass}
                  .value=${this.draft.icon || "mdi:calendar-clock"}
                  .disabled=${this.readOnly}
                  @value-changed=${(o) => this.draft = { ...this.draft, icon: o.detail }}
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
                          @input=${(o) => this.newGroupName = o.target.value}
                          @keydown=${(o) => {
      o.key === "Enter" ? (o.preventDefault(), this._confirmNewGroup()) : o.key === "Escape" && (this.creatingGroup = !1);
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
                          .value=${n}
                          ?disabled=${this.readOnly}
                          @change=${(o) => {
      const c = o.target.value;
      this.draft = { ...this.draft, group: c };
    }}
                        >
                          <option value="" ?selected=${n === ""}>No group</option>
                          ${i.map(
      (o) => l`<option value=${o} ?selected=${n === o}>${o}</option>`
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
                  @input=${(o) => this.tagsText = o.target.value}
                />
              </div>
            </div>

            <div>
              <label class="field-label">Area</label>
              <cs-area-picker
                .hass=${this.hass}
                .value=${r}
                .areas=${s}
                .disabled=${this.readOnly}
                @value-changed=${(o) => this.draft = {
      ...this.draft,
      area_id: o.detail || null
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
      entries: [...t, Oe("window")]
    }}
                      >
                        + Time Window
                      </button>
                      <button
                        type="button"
                        class="btn btn-sm"
                        @click=${() => this.draft = {
      ...this.draft,
      entries: [...t, Oe("point")]
    }}
                      >
                        + Point Event
                      </button>
                    </div>
                  `}
            </div>

            ${t.map(
      (o, c) => l`
                <div class="entry-box">
                  <div class="entry-head">
                    <div class="entry-head-fields">
                      <select
                        class="select"
                        style="width:auto;"
                        .value=${o.entry_type}
                        ?disabled=${this.readOnly}
                        @change=${(p) => this._setEntryType(
        c,
        p.target.value
      )}
                      >
                        <option value="window" ?selected=${o.entry_type === "window"}>
                          Time Window (Start → End)
                        </option>
                        <option value="point" ?selected=${o.entry_type === "point"}>
                          Single-Point Event (At Time)
                        </option>
                      </select>
                      <input
                        class="input"
                        style="max-width:200px;"
                        placeholder="Optional label"
                        .value=${o.label}
                        ?disabled=${this.readOnly}
                        @input=${(p) => this._updateEntry(c, {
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
        entries: t.filter((p, u) => u !== c)
      }}
                          >
                            ${y("mdi:delete", 14)}
                          </button>
                        ` : ""}
                  </div>

                  <div class="day-pills">
                    ${es.map(
        (p, u) => l`
                        <button
                          type="button"
                          class="day-btn ${o.weekdays.includes(u) ? "active" : ""}"
                          ?disabled=${this.readOnly}
                          @click=${() => this._toggleWeekday(c, u)}
                        >
                          ${p}
                        </button>
                      `
      )}
                    ${this.readOnly ? "" : l`
                          <button
                            type="button"
                            class="btn btn-sm"
                            @click=${() => this._updateEntry(c, { weekdays: [0, 1, 2, 3, 4, 5, 6] })}
                          >
                            All
                          </button>
                          <button
                            type="button"
                            class="btn btn-sm"
                            @click=${() => this._updateEntry(c, { weekdays: [0, 1, 2, 3, 4] })}
                          >
                            Weekdays
                          </button>
                          <button
                            type="button"
                            class="btn btn-sm"
                            @click=${() => this._updateEntry(c, { weekdays: [5, 6] })}
                          >
                            Weekends
                          </button>
                        `}
                  </div>

                  ${o.entry_type === "window" ? l`
                        <div class="row-2">
                          <cs-time-spec-picker
                            label="Start Time"
                            .value=${o.start}
                            .weekdays=${o.weekdays}
                            .api=${this.api}
                            .disabled=${this.readOnly}
                            @value-changed=${(p) => this._updateEntry(c, { start: p.detail })}
                          ></cs-time-spec-picker>

                          <cs-time-spec-picker
                            label="End Time"
                            .value=${o.end}
                            .weekdays=${o.weekdays}
                            .api=${this.api}
                            .disabled=${this.readOnly}
                            @value-changed=${(p) => this._updateEntry(c, { end: p.detail })}
                          ></cs-time-spec-picker>
                        </div>

                        <label style="display:flex; align-items:center; gap:8px; font-size:12px;">
                          <input
                            type="checkbox"
                            .checked=${o.crosses_midnight}
                            ?disabled=${this.readOnly}
                            @change=${(p) => this._updateEntry(c, {
        crosses_midnight: p.target.checked
      })}
                          />
                          <span>End time is on the next day (crosses midnight)</span>
                        </label>

                        ${Ns(o) ? l`
                              <div class="warn-note">
                                End time is earlier than Start time. Enable "crosses midnight" if this window runs overnight.
                              </div>
                            ` : ""}
                      ` : l`
                        <cs-time-spec-picker
                          label="Trigger At"
                          .value=${o.at}
                          .weekdays=${o.weekdays}
                          .api=${this.api}
                          .disabled=${this.readOnly}
                          @value-changed=${(p) => this._updateEntry(c, { at: p.detail })}
                        ></cs-time-spec-picker>

                        <div style="display:flex; align-items:center; gap:8px; font-size:12px;">
                          <span>Binary sensor pulse duration (seconds):</span>
                          <input
                            class="input"
                            type="number"
                            min="1"
                            max="60"
                            style="width:70px;"
                            .value=${String(o.pulse_seconds ?? 2)}
                            ?disabled=${this.readOnly}
                            @change=${(p) => this._updateEntry(c, {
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
                @actions-changed=${(o) => this.sharedStartActions = o.detail}
              ></cs-action-builder>

              <cs-condition-builder
                title=${e ? "Start Conditions" : "Conditions"}
                .collapsible=${!0}
                .showBinarySensorOption=${!1}
                .conditions=${this.sharedStartConditions}
                .mode=${this.sharedStartConditionMode}
                .hass=${this.hass}
                .disabled=${this.readOnly}
                @conditions-changed=${(o) => {
      this.sharedStartConditions = o.detail.conditions, this.sharedStartConditionMode = o.detail.mode;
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
                      @actions-changed=${(o) => this.sharedEndActions = o.detail}
                    ></cs-action-builder>

                    <cs-condition-builder
                      title="End Conditions"
                      .collapsible=${!0}
                      .showBinarySensorOption=${!1}
                      .conditions=${this.sharedEndConditions}
                      .mode=${this.sharedEndConditionMode}
                      .hass=${this.hass}
                      .disabled=${this.readOnly}
                      @conditions-changed=${(o) => {
      this.sharedEndConditions = o.detail.conditions, this.sharedEndConditionMode = o.detail.mode;
    }}
                    ></cs-condition-builder>
                  ` : ""}
            </div>

            ${this.currentBinarySensorId || this.currentSwitchId ? (() => {
      var _;
      const o = (this.draft.name || "").trim(), c = Le(o), p = c ? `binary_sensor.${c}_active` : "", u = c ? `switch.${c}_enabled` : "", h = !!(c && (this.currentBinarySensorId && this.currentBinarySensorId !== p || this.currentSwitchId && this.currentSwitchId !== u)), f = this.pendingEntityRename && h;
      return l`
                    <div class="entity-strip">
                      <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                        <strong>Automation Entities</strong>
                        ${!this.readOnly && ((_ = this.schedule) != null && _.id) && h ? f ? l`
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
                                ${f && p && p !== this.currentBinarySensorId ? l`<div class="entity-rename-target">→ <code>${p}</code></div>` : ""}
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
                                ${f && u && u !== this.currentSwitchId ? l`<div class="entity-rename-target">→ <code>${u}</code></div>` : ""}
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
            ${(d = this.schedule) != null && d.id && !this.readOnly ? l`
                  <button
                    type="button"
                    class="btn"
                    ?disabled=${this.duplicating || this.saving}
                    @click=${this._duplicate}
                  >
                    ${y("mdi:content-copy", 15)}
                    ${this.duplicating ? "Duplicating..." : "Duplicate"}
                  </button>
                ` : l`<span></span>`}
            <div class="footer-right">
              <button type="button" class="btn" @click=${this._close}>Cancel</button>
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
      const o = Le((this.draft.name || "").trim()), c = o ? `binary_sensor.${o}_active` : this.currentBinarySensorId, p = o ? `switch.${o}_enabled` : this.currentSwitchId;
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
                            <code>${this.currentBinarySensorId}</code> → <code>${c}</code>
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
    `;
  }
};
k.styles = [
  V,
  z`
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
S([
  m({ attribute: !1 })
], k.prototype, "schedule", 2);
S([
  m({ type: Array })
], k.prototype, "existingGroups", 2);
S([
  m({ type: Array })
], k.prototype, "availableAreas", 2);
S([
  m({ attribute: !1 })
], k.prototype, "hass", 2);
S([
  m({ attribute: !1 })
], k.prototype, "api", 2);
S([
  m({ type: Boolean })
], k.prototype, "readOnly", 2);
S([
  g()
], k.prototype, "draft", 2);
S([
  g()
], k.prototype, "sharedStartActions", 2);
S([
  g()
], k.prototype, "sharedEndActions", 2);
S([
  g()
], k.prototype, "sharedStartConditions", 2);
S([
  g()
], k.prototype, "sharedStartConditionMode", 2);
S([
  g()
], k.prototype, "sharedEndConditions", 2);
S([
  g()
], k.prototype, "sharedEndConditionMode", 2);
S([
  g()
], k.prototype, "tagsText", 2);
S([
  g()
], k.prototype, "saving", 2);
S([
  g()
], k.prototype, "errorMsg", 2);
S([
  g()
], k.prototype, "copiedId", 2);
S([
  g()
], k.prototype, "customGroups", 2);
S([
  g()
], k.prototype, "creatingGroup", 2);
S([
  g()
], k.prototype, "newGroupName", 2);
S([
  g()
], k.prototype, "currentBinarySensorId", 2);
S([
  g()
], k.prototype, "currentSwitchId", 2);
S([
  g()
], k.prototype, "renameModalOpen", 2);
S([
  g()
], k.prototype, "pendingEntityRename", 2);
S([
  g()
], k.prototype, "duplicating", 2);
S([
  g()
], k.prototype, "infoMsg", 2);
k = S([
  F("cs-schedule-editor")
], k);
var Ps = Object.defineProperty, zs = Object.getOwnPropertyDescriptor, le = (t, e, s, i) => {
  for (var n = i > 1 ? void 0 : i ? zs(e, s) : e, r = t.length - 1, a; r >= 0; r--)
    (a = t[r]) && (n = (i ? a(e, s, n) : a(n)) || n);
  return i && n && Ps(e, s, n), n;
};
const Hs = [0, 3, 6, 9, 12, 15, 18, 21, 24];
let W = class extends C {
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
    const e = (a, d) => {
      const o = $e(t.events[a]);
      return o === null ? d : Math.round(o / 1440 * 1e3) / 10;
    }, s = e("dawn", 25), i = e("sunrise", 28), n = e("sunset", 74), r = e("dusk", 77);
    return `linear-gradient(90deg,
      rgba(15, 23, 42, 0.16) 0%,
      rgba(15, 23, 42, 0.16) ${s}%,
      rgba(251, 146, 60, 0.16) ${i}%,
      rgba(56, 189, 248, 0.08) ${Math.min(50, (i + n) / 2)}%,
      rgba(251, 146, 60, 0.16) ${n}%,
      rgba(15, 23, 42, 0.16) ${r}%,
      rgba(15, 23, 42, 0.16) 100%)`;
  }
  _buildResolvedMap() {
    var e;
    const t = /* @__PURE__ */ new Map();
    for (const s of this.schedules)
      for (const i of ((e = s.runtime) == null ? void 0 : e.resolved_entries) || [])
        t.set(`${s.id}:${i.entry_id}`, i);
    return t;
  }
  _edit(t) {
    this.dispatchEvent(
      new CustomEvent("edit-schedule", { detail: t, bubbles: !0, composed: !0 })
    );
  }
  render() {
    const t = this._buildResolvedMap(), e = $e(this.nowIso), s = this.mode === "daily" ? this.solarWeek[this.selectedWeekday] || this.solarToday : this.solarToday, i = this._buildSolarGradient(s);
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
                    ${Ie.map(
      (n, r) => l`
                        <button
                          type="button"
                          class=${this.selectedWeekday === r ? "active" : ""}
                          @click=${() => this.selectedWeekday = r}
                        >
                          ${n}
                        </button>
                      `
    )}
                  </div>
                ` : ""}
          </div>

          ${s ? l`
                <div class="solar-legend">
                  <span>🌅 Sunrise ${Y(s.events.sunrise)}</span>
                  <span>🌇 Sunset ${Y(s.events.sunset)}</span>
                  <span>🌆 Dusk ${Y(s.events.dusk)}</span>
                </div>
              ` : ""}
        </div>

        <div class="timeline-scroll">
          <div class="timeline-inner">
            <div class="axis-row">
              ${Hs.map(
      (n) => l`
                  <span class="axis-tick" style="left:${n / 24 * 100}%">
                    ${String(n).padStart(2, "0")}:00
                  </span>
                `
    )}
            </div>

            ${this.mode === "daily" ? this._renderDaily(t, i, e) : this._renderWeekly(t, e)}
          </div>
        </div>
      </div>
    `;
  }
  _renderDaily(t, e, s) {
    const i = pt(
      this.schedules,
      this.selectedWeekday,
      t
    );
    return this.schedules.length === 0 ? l`<p style="color:var(--cs-text-muted); font-size:13px; padding:16px 0;">
        No schedules yet. Create one to see it plotted on the timeline.
      </p>` : l`
      <div>
        ${this.schedules.map((n) => {
      const r = i.filter((a) => a.schedule.id === n.id);
      return l`
            <div class="track-row">
              <div class="row-label" title=${n.name}>
                ${y(n.icon || "mdi:calendar-clock", 16)}
                <span>${n.name}</span>
              </div>
              <div class="track" style="background:${e}">
                ${s !== null ? l`<div class="now-line" style="left:${s / 1440 * 100}%"></div>` : ""}
                ${r.map(
        (a) => a.isPoint ? l`
                        <div
                          class="point-pin ${n.enabled ? "" : "disabled"}"
                          style="left:${a.startMin / 1440 * 100}%"
                          title="${n.name}: ${a.startLabel}"
                          @click=${() => this._edit(n)}
                        >
                          ${a.hasSunStart ? y("mdi:weather-sunset", 12) : ""}
                          <span>${a.startLabel}</span>
                        </div>
                      ` : l`
                        <div
                          class="bar ${a.hasSunStart || a.hasSunEnd ? "sun-anchored" : ""} ${n.enabled ? "" : "disabled"}"
                          style="left:${a.startMin / 1440 * 100}%; width:${Math.max(2, (a.endMin - a.startMin) / 1440 * 100)}%"
                          title="${n.name}: ${a.startLabel} → ${a.endLabel}"
                          @click=${() => this._edit(n)}
                        >
                          ${a.hasSunStart || a.hasSunEnd ? y("mdi:weather-sunset", 12) : ""}
                          <span>${a.startLabel} → ${a.endLabel}</span>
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
        ${Ie.map((s, i) => {
      const n = pt(
        this.schedules,
        i,
        t
      ), r = this.solarWeek[i] || this.solarToday;
      return l`
            <div class="track-row">
              <div class="row-label">
                <strong>${s}</strong>
                <span style="font-size:11px; color:var(--cs-text-muted);">
                  (${n.length})
                </span>
              </div>
              <div class="track" style="background:${this._buildSolarGradient(r)}">
                ${e !== null && i === this.selectedWeekday ? l`<div class="now-line" style="left:${e / 1440 * 100}%"></div>` : ""}
                ${n.map(
        (a) => a.isPoint ? l`
                        <div
                          class="point-pin ${a.schedule.enabled ? "" : "disabled"}"
                          style="left:${a.startMin / 1440 * 100}%"
                          title="${a.schedule.name}: ${a.startLabel}"
                          @click=${() => this._edit(a.schedule)}
                        >
                          ${a.schedule.name} (${a.startLabel})
                        </div>
                      ` : l`
                        <div
                          class="bar ${a.hasSunStart || a.hasSunEnd ? "sun-anchored" : ""} ${a.schedule.enabled ? "" : "disabled"}"
                          style="left:${a.startMin / 1440 * 100}%; width:${Math.max(2, (a.endMin - a.startMin) / 1440 * 100)}%"
                          title="${a.schedule.name}: ${a.startLabel} → ${a.endLabel}"
                          @click=${() => this._edit(a.schedule)}
                        >
                          ${a.schedule.name} · ${a.startLabel}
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
W.styles = [
  V,
  z`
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
le([
  m({ type: Array })
], W.prototype, "schedules", 2);
le([
  m({ attribute: !1 })
], W.prototype, "solarToday", 2);
le([
  m({ type: Array })
], W.prototype, "solarWeek", 2);
le([
  m({ type: String })
], W.prototype, "nowIso", 2);
le([
  g()
], W.prototype, "mode", 2);
le([
  g()
], W.prototype, "selectedWeekday", 2);
W = le([
  F("cs-timeline-view")
], W);
var Ls = Object.defineProperty, O = (t, e, s, i) => {
  for (var n = void 0, r = t.length - 1, a; r >= 0; r--)
    (a = t[r]) && (n = a(e, s, n) || n);
  return n && Ls(e, s, n), n;
};
const qe = class qe extends C {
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
      this.api ? this.api.updateHass(this.hass, this.panel) : this.api = new Kt(this.hass, this.panel), this.unsubWs && (this.unsubWs(), this.unsubWs = void 0), this.loading = !0, this.errorMsg = "";
      try {
        const { initial: e, unsub: s } = await this.api.subscribe((i) => {
          this.snapshot = i;
        });
        this.snapshot = e, this.unsubWs = s;
      } catch (e) {
        this.errorMsg = K(e);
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
    const s = /* @__PURE__ */ new Set();
    for (const i of e)
      i.group && s.add(i.group);
    return [...s].sort((i, n) => i.localeCompare(n));
  }
  _getTags(e) {
    const s = /* @__PURE__ */ new Set();
    for (const i of e)
      for (const n of i.tags || []) s.add(n);
    return [...s].sort((i, n) => i.localeCompare(n));
  }
  _getAreas() {
    var s, i;
    const e = /* @__PURE__ */ new Map();
    for (const n of ((s = this.snapshot) == null ? void 0 : s.areas) || [])
      e.set(n.area_id, n);
    for (const n of Object.values(((i = this.hass) == null ? void 0 : i.areas) || {}))
      e.has(n.area_id) || e.set(n.area_id, n);
    return [...e.values()].sort((n, r) => n.name.localeCompare(r.name));
  }
  _filterSchedules(e) {
    const s = this.searchQuery.trim().toLowerCase();
    return e.filter((i) => !(this.selectedGroup === "__UNGROUPED__" && i.group || this.selectedGroup !== "ALL" && this.selectedGroup !== "__UNGROUPED__" && i.group !== this.selectedGroup || this.selectedTag && !(i.tags || []).includes(this.selectedTag) || s && !`${i.name} ${i.group} ${(i.tags || []).join(" ")}`.toLowerCase().includes(s)));
  }
  async _onToggle(e) {
    if (this.api)
      try {
        this.snapshot = await this.api.toggleSchedule(
          e.detail.scheduleId,
          e.detail.enabled
        );
      } catch (s) {
        this.errorMsg = K(s);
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
      const s = await this.api.deleteSchedule(e.id);
      this.snapshot = s, this.deletingSchedule = null;
      const i = s.schedules || [];
      this.selectedGroup !== "ALL" && this.selectedGroup !== "__UNGROUPED__" && !i.some((n) => n.group === this.selectedGroup) && (this.selectedGroup = "ALL"), this.selectedTag && !i.some((n) => (n.tags || []).includes(this.selectedTag)) && (this.selectedTag = "");
    } catch (s) {
      this.errorMsg = K(s), this.deletingSchedule = null;
    } finally {
      this.deletingBusy = !1;
    }
  }
  _onRunNow(e) {
    const s = e.detail.startActions.length > 0 ? "start" : "end";
    this.runningConfirm = {
      ...e.detail,
      selectedPhase: s
    };
  }
  async _confirmRunNow() {
    if (!this.api || !this.runningConfirm) return;
    const { schedule: e, startActions: s, endActions: i, selectedPhase: n } = this.runningConfirm, r = n === "end" ? i : s;
    if (r.length !== 0) {
      this.runningBusy = !0, this.errorMsg = "";
      try {
        const a = await this.api.testActions(r, e.id);
        a.snapshot && (this.snapshot = a.snapshot), a.success || (this.errorMsg = a.error || "Failed to run actions."), this.runningConfirm = null;
      } catch (a) {
        this.errorMsg = K(a), this.runningConfirm = null;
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
        this.errorMsg = K(e);
      }
    }
  }
  render() {
    var d, o, c, p, u, h, f, _, x, v, $, B, R;
    const e = ((d = this.snapshot) == null ? void 0 : d.schedules) || [], s = ((o = this.snapshot) == null ? void 0 : o.permissions) || {
      is_admin: !!((p = (c = this.hass) == null ? void 0 : c.user) != null && p.is_admin),
      non_admin_permission: "full",
      can_view: !0,
      can_toggle: !0,
      can_edit: !0,
      can_manage_settings: !!((h = (u = this.hass) == null ? void 0 : u.user) != null && h.is_admin)
    }, i = this._getGroups(e), n = this._getTags(e);
    this.selectedGroup !== "ALL" && this.selectedGroup !== "__UNGROUPED__" && !i.includes(this.selectedGroup) && (this.selectedGroup = "ALL"), this.selectedTag && !n.includes(this.selectedTag) && (this.selectedTag = "");
    const r = this._filterSchedules(e), a = ((_ = (f = this.snapshot) == null ? void 0 : f.settings) == null ? void 0 : _.panel_title) || ((v = (x = this.panel) == null ? void 0 : x.config) == null ? void 0 : v.panel_title) || Zt;
    return l`
      <header class="app-bar">
        <div class="brand">
          ${this.narrow ? l`
                <button type="button" class="btn btn-icon" @click=${this._toggleSidebar}>
                  ${y("mdi:menu", 20)}
                </button>
              ` : ""}
          ${y("mdi:calendar-clock", 22)}
          <span>${qt}</span>
        </div>

        <div class="top-controls">
          <div class="seg">
            <button
              type="button"
              class=${this.activeView === "cards" ? "active" : ""}
              @click=${() => this.activeView = "cards"}
            >
              ${y("mdi:view-grid-outline", 16)} Cards
            </button>
            <button
              type="button"
              class=${this.activeView === "timeline" ? "active" : ""}
              @click=${() => this.activeView = "timeline"}
            >
              ${y("mdi:chart-timeline", 16)} Timeline
            </button>
          </div>

          ${s.can_manage_settings ? l`
                <button
                  type="button"
                  class="btn btn-icon"
                  title="Permissions & Panel Settings"
                  @click=${() => {
      var b;
      this.settingsDraft = {
        ...((b = this.snapshot) == null ? void 0 : b.settings) || {
          panel_title: a,
          panel_icon: "mdi:calendar-clock",
          non_admin_permission: "full"
        }
      }, this.settingsOpen = !0;
    }}
                >
                  ${y("mdi:shield-account", 18)}
                </button>
              ` : ""}

          ${s.can_edit ? l`
                <button
                  type="button"
                  class="btn btn-primary"
                  @click=${() => {
      this.editingSchedule = null, this.editorOpen = !0;
    }}
                >
                  ${y("mdi:plus", 16)} New Schedule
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
            ${i.map(
      (b) => l`
                <button
                  type="button"
                  class="tab-pill ${this.selectedGroup === b ? "active" : ""}"
                  @click=${() => this.selectedGroup = b}
                >
                  ${b}
                </button>
              `
    )}
            ${e.some((b) => !b.group) && i.length > 0 ? l`
                  <button
                    type="button"
                    class="tab-pill ${this.selectedGroup === "__UNGROUPED__" ? "active" : ""}"
                    @click=${() => this.selectedGroup = "__UNGROUPED__"}
                  >
                    Ungrouped
                  </button>
                ` : ""}
            ${n.map(
      (b) => l`
                <button
                  type="button"
                  class="tab-pill ${this.selectedTag === b ? "active" : ""}"
                  @click=${() => this.selectedTag = this.selectedTag === b ? "" : b}
                >
                  #${b}
                </button>
              `
    )}
          </div>

          <input
            class="input search-input"
            placeholder="Search schedules..."
            .value=${this.searchQuery}
            @input=${(b) => this.searchQuery = b.target.value}
          />
        </div>

        ${this.loading && !this.snapshot ? l`<div class="empty-state">Loading schedules...</div>` : this.activeView === "timeline" ? l`
                <cs-timeline-view
                  .schedules=${r}
                  .solarToday=${($ = this.snapshot) == null ? void 0 : $.solar_today}
                  .solarWeek=${((B = this.snapshot) == null ? void 0 : B.solar_week) || []}
                  .nowIso=${((R = this.snapshot) == null ? void 0 : R.now) || ""}
                  @edit-schedule=${(b) => {
      this.editingSchedule = b.detail, this.editorOpen = !0;
    }}
                ></cs-timeline-view>
              ` : this._renderCardsGrouped(r, s)}
      </main>

      ${this.editorOpen ? l`
            <cs-schedule-editor
              .schedule=${this.editingSchedule}
              .existingGroups=${i}
              .availableAreas=${this._getAreas()}
              .hass=${this.hass}
              .api=${this.api}
              .readOnly=${!s.can_edit}
              @close=${() => this.editorOpen = !1}
              @snapshot-updated=${(b) => {
      b.detail && (this.snapshot = b.detail);
    }}
              @saved=${(b) => {
      b.detail && (this.snapshot = b.detail);
    }}
            ></cs-schedule-editor>
          ` : ""}

      ${this.settingsOpen ? l`
            <div
              class="modal-backdrop"
              @click=${(b) => b.target === b.currentTarget && (this.settingsOpen = !1)}
            >
              <div class="modal-card">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <strong>Access & Sidebar Settings</strong>
                  <button
                    type="button"
                    class="btn btn-icon btn-sm"
                    @click=${() => this.settingsOpen = !1}
                  >
                    ${y("mdi:close", 16)}
                  </button>
                </div>

                <div>
                  <label class="field-label">Non-Admin User Permissions</label>
                  <select
                    class="select"
                    .value=${this.settingsDraft.non_admin_permission || "full"}
                    @change=${(b) => this.settingsDraft = {
      ...this.settingsDraft,
      non_admin_permission: b.target.value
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
                      Toggle only (view and enable/disable schedules)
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
              @click=${(b) => b.target === b.currentTarget && !this.deletingBusy && (this.deletingSchedule = null)}
            >
              <div class="modal-card" role="dialog" aria-label="Delete Schedule Confirmation">
                <div class="delete-head">
                  <div class="delete-icon">${y("mdi:delete", 22)}</div>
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
      const { schedule: b, startActions: w, endActions: I, hasWindows: ee, selectedPhase: te } = this.runningConfirm, de = te === "end" ? I : w, ce = ee || w.length > 0 && I.length > 0, kt = ce ? te === "end" ? "Run End Actions" : "Run Start Actions" : "Run Actions";
      return l`
              <div
                class="modal-backdrop"
                @click=${(Ee) => Ee.target === Ee.currentTarget && !this.runningBusy && (this.runningConfirm = null)}
              >
                <div class="modal-card" role="dialog" aria-label="Run Actions Confirmation">
                  <div class="delete-head">
                    <div class="run-icon">${y("mdi:play", 22)}</div>
                    <div>
                      <strong style="font-size:16px;">
                        Run Actions for "${b.name}"
                      </strong>
                      <div style="font-size:12px; color:var(--cs-text-muted); margin-top:2px;">
                        ${ce ? "Choose whether to run the Start Actions or End Actions right now." : "Confirm to run this routine's actions right now."}
                      </div>
                    </div>
                  </div>

                  ${ce ? l`
                        <div class="seg" style="width:100%;">
                          <button
                            type="button"
                            style="flex:1; justify-content:center;"
                            class=${te === "start" ? "active" : ""}
                            ?disabled=${this.runningBusy || w.length === 0}
                            @click=${() => this.runningConfirm = {
        ...this.runningConfirm,
        selectedPhase: "start"
      }}
                          >
                            Start Actions (${w.length})
                          </button>
                          <button
                            type="button"
                            style="flex:1; justify-content:center;"
                            class=${te === "end" ? "active" : ""}
                            ?disabled=${this.runningBusy || I.length === 0}
                            @click=${() => this.runningConfirm = {
        ...this.runningConfirm,
        selectedPhase: "end"
      }}
                          >
                            End Actions (${I.length})
                          </button>
                        </div>
                      ` : ""}

                  <div class="run-actions-list">
                    ${de.length > 0 ? de.map(
        (Ee) => l`<span class="pill">${Ze(Ee, this.hass)}</span>`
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
                      ?disabled=${this.runningBusy || de.length === 0}
                      @click=${this._confirmRunNow}
                    >
                      ${this.runningBusy ? "Running..." : kt}
                    </button>
                  </div>
                </div>
              </div>
            `;
    })() : ""}
    `;
  }
  _renderCardsGrouped(e, s) {
    if (e.length === 0)
      return l`
        <div class="empty-state">
          <p style="margin:0 0 10px;">No schedules match the current view.</p>
          ${s.can_edit ? l`
                <button
                  type="button"
                  class="btn btn-primary"
                  @click=${() => {
        this.editingSchedule = null, this.editorOpen = !0;
      }}
                >
                  ${y("mdi:plus", 16)} Create Your First Schedule
                </button>
              ` : ""}
        </div>
      `;
    const i = /* @__PURE__ */ new Map();
    for (const n of e) {
      const r = n.group || "General", a = i.get(r) || [];
      a.push(n), i.set(r, a);
    }
    return l`
      ${[...i.entries()].map(
      ([n, r]) => l`
          <section class="group-section">
            <div class="group-heading">
              ${y("mdi:folder-outline", 15)}
              <span>${n} (${r.length})</span>
            </div>
            <div class="cards-grid">
              ${r.map(
        (a) => {
          var d;
          return l`
                  <cs-schedule-card
                    .schedule=${a}
                    .permissions=${s}
                    .hass=${this.hass}
                    .nowIso=${((d = this.snapshot) == null ? void 0 : d.now) || ""}
                    @toggle-schedule=${this._onToggle}
                    @edit-schedule=${(o) => {
            this.editingSchedule = o.detail, this.editorOpen = !0;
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
qe.styles = [
  V,
  z`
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
let A = qe;
O([
  m({ attribute: !1 })
], A.prototype, "hass");
O([
  m({ type: Boolean })
], A.prototype, "narrow");
O([
  m({ attribute: !1 })
], A.prototype, "panel");
O([
  g()
], A.prototype, "snapshot");
O([
  g()
], A.prototype, "loading");
O([
  g()
], A.prototype, "errorMsg");
O([
  g()
], A.prototype, "activeView");
O([
  g()
], A.prototype, "searchQuery");
O([
  g()
], A.prototype, "selectedGroup");
O([
  g()
], A.prototype, "selectedTag");
O([
  g()
], A.prototype, "editorOpen");
O([
  g()
], A.prototype, "editingSchedule");
O([
  g()
], A.prototype, "settingsOpen");
O([
  g()
], A.prototype, "settingsDraft");
O([
  g()
], A.prototype, "deletingSchedule");
O([
  g()
], A.prototype, "deletingBusy");
O([
  g()
], A.prototype, "runningConfirm");
O([
  g()
], A.prototype, "runningBusy");
customElements.get(rt) || customElements.define(rt, A);
export {
  A as CustomSchedulesPanel
};
