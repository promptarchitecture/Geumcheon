var D5XR = (function() {
	function _typeof(o) {
		"@babel/helpers - typeof";
		return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(o$1) {
			return typeof o$1;
		} : function(o$1) {
			return o$1 && "function" == typeof Symbol && o$1.constructor === Symbol && o$1 !== Symbol.prototype ? "symbol" : typeof o$1;
		}, _typeof(o);
	}
	function toPrimitive(t, r) {
		if ("object" != _typeof(t) || !t) return t;
		var e = t[Symbol.toPrimitive];
		if (void 0 !== e) {
			var i = e.call(t, r || "default");
			if ("object" != _typeof(i)) return i;
			throw new TypeError("@@toPrimitive must return a primitive value.");
		}
		return ("string" === r ? String : Number)(t);
	}
	function toPropertyKey(t) {
		var i = toPrimitive(t, "string");
		return "symbol" == _typeof(i) ? i : i + "";
	}
	function _defineProperty(e, r, t) {
		return (r = toPropertyKey(r)) in e ? Object.defineProperty(e, r, {
			value: t,
			enumerable: !0,
			configurable: !0,
			writable: !0
		}) : e[r] = t, e;
	}
	/**
	* @vue/shared v3.6.0-alpha.2
	* (c) 2018-present Yuxi (Evan) You and Vue contributors
	* @license MIT
	**/
	/*! #__NO_SIDE_EFFECTS__ */
	/* @__NO_SIDE_EFFECTS__ */
	function makeMap(str) {
		const map$1 = /* @__PURE__ */ Object.create(null);
		for (const key of str.split(",")) map$1[key] = 1;
		return (val) => val in map$1;
	}
	var EMPTY_OBJ = Object.freeze({});
	Object.freeze([]);
	var NOOP = () => {};
	var NO = () => false;
	var extend = Object.assign;
	var hasOwnProperty$1 = Object.prototype.hasOwnProperty;
	var hasOwn = (val, key) => hasOwnProperty$1.call(val, key);
	var isArray = Array.isArray;
	var isMap = (val) => toTypeString(val) === "[object Map]";
	var isSet = (val) => toTypeString(val) === "[object Set]";
	var isFunction = (val) => typeof val === "function";
	var isString = (val) => typeof val === "string";
	var isSymbol = (val) => typeof val === "symbol";
	var isObject = (val) => val !== null && typeof val === "object";
	var isPromise = (val) => {
		return (isObject(val) || isFunction(val)) && isFunction(val.then) && isFunction(val.catch);
	};
	var objectToString = Object.prototype.toString;
	var toTypeString = (value) => objectToString.call(value);
	var toRawType = (value) => {
		return toTypeString(value).slice(8, -1);
	};
	var isPlainObject = (val) => toTypeString(val) === "[object Object]";
	var isIntegerKey = (key) => isString(key) && key !== "NaN" && key[0] !== "-" && "" + parseInt(key, 10) === key;
	var cacheStringFunction = (fn) => {
		const cache = /* @__PURE__ */ Object.create(null);
		return (str) => {
			return cache[str] || (cache[str] = fn(str));
		};
	};
	var camelizeRE = /-(\w)/g;
	var camelizeReplacer = (_, c) => c ? c.toUpperCase() : "";
	cacheStringFunction((str) => str.replace(camelizeRE, camelizeReplacer));
	var hyphenateRE = /\B([A-Z])/g;
	cacheStringFunction((str) => str.replace(hyphenateRE, "-$1").toLowerCase());
	var capitalize = cacheStringFunction((str) => {
		return str.charAt(0).toUpperCase() + str.slice(1);
	});
	var toHandlerKey = cacheStringFunction((str) => {
		return str ? `on${capitalize(str)}` : ``;
	});
	var hasChanged = (value, oldValue) => !Object.is(value, oldValue);
	var def = (obj, key, value, writable = false) => {
		Object.defineProperty(obj, key, {
			configurable: true,
			enumerable: false,
			writable,
			value
		});
	};
	var _globalThis;
	var getGlobalThis = () => {
		return _globalThis || (_globalThis = typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
	};
	function warn$2(msg, ...args) {
		console.warn(`[Vue warn] ${msg}`, ...args);
	}
	var ReactiveFlags$1 = /* @__PURE__ */ ((ReactiveFlags2) => {
		ReactiveFlags2[ReactiveFlags2["None"] = 0] = "None";
		ReactiveFlags2[ReactiveFlags2["Mutable"] = 1] = "Mutable";
		ReactiveFlags2[ReactiveFlags2["Watching"] = 2] = "Watching";
		ReactiveFlags2[ReactiveFlags2["RecursedCheck"] = 4] = "RecursedCheck";
		ReactiveFlags2[ReactiveFlags2["Recursed"] = 8] = "Recursed";
		ReactiveFlags2[ReactiveFlags2["Dirty"] = 16] = "Dirty";
		ReactiveFlags2[ReactiveFlags2["Pending"] = 32] = "Pending";
		return ReactiveFlags2;
	})(ReactiveFlags$1 || {});
	var notifyBuffer = [];
	var batchDepth = 0;
	var activeSub = void 0;
	var notifyIndex = 0;
	var notifyBufferLength = 0;
	function setActiveSub(sub) {
		try {
			return activeSub;
		} finally {
			activeSub = sub;
		}
	}
	function startBatch() {
		++batchDepth;
	}
	function endBatch() {
		if (!--batchDepth && notifyBufferLength) flush();
	}
	function link(dep, sub) {
		const prevDep = sub.depsTail;
		if (prevDep !== void 0 && prevDep.dep === dep) return;
		let nextDep = void 0;
		if (sub.flags & 4) {
			nextDep = prevDep !== void 0 ? prevDep.nextDep : sub.deps;
			if (nextDep !== void 0 && nextDep.dep === dep) {
				sub.depsTail = nextDep;
				return;
			}
		}
		const prevSub = dep.subsTail;
		const newLink = sub.depsTail = dep.subsTail = {
			dep,
			sub,
			prevDep,
			nextDep,
			prevSub,
			nextSub: void 0
		};
		if (nextDep !== void 0) nextDep.prevDep = newLink;
		if (prevDep !== void 0) prevDep.nextDep = newLink;
		else sub.deps = newLink;
		if (prevSub !== void 0) prevSub.nextSub = newLink;
		else dep.subs = newLink;
	}
	function unlink(link2, sub = link2.sub) {
		const dep = link2.dep;
		const prevDep = link2.prevDep;
		const nextDep = link2.nextDep;
		const nextSub = link2.nextSub;
		const prevSub = link2.prevSub;
		if (nextDep !== void 0) nextDep.prevDep = prevDep;
		else sub.depsTail = prevDep;
		if (prevDep !== void 0) prevDep.nextDep = nextDep;
		else sub.deps = nextDep;
		if (nextSub !== void 0) nextSub.prevSub = prevSub;
		else dep.subsTail = prevSub;
		if (prevSub !== void 0) prevSub.nextSub = nextSub;
		else if ((dep.subs = nextSub) === void 0) {
			let toRemove = dep.deps;
			if (toRemove !== void 0) {
				do
					toRemove = unlink(toRemove, dep);
				while (toRemove !== void 0);
				dep.flags |= 16;
			}
		}
		return nextDep;
	}
	function propagate(link2) {
		let next = link2.nextSub;
		let stack$1;
		top: do {
			const sub = link2.sub;
			let flags = sub.flags;
			if (flags & 3) {
				if (!(flags & 60)) sub.flags = flags | 32;
				else if (!(flags & 12)) flags = 0;
				else if (!(flags & 4)) sub.flags = flags & -9 | 32;
				else if (!(flags & 48) && isValidLink(link2, sub)) {
					sub.flags = flags | 40;
					flags &= 1;
				} else flags = 0;
				if (flags & 2) notifyBuffer[notifyBufferLength++] = sub;
				if (flags & 1) {
					const subSubs = sub.subs;
					if (subSubs !== void 0) {
						link2 = subSubs;
						if (subSubs.nextSub !== void 0) {
							stack$1 = {
								value: next,
								prev: stack$1
							};
							next = link2.nextSub;
						}
						continue;
					}
				}
			}
			if ((link2 = next) !== void 0) {
				next = link2.nextSub;
				continue;
			}
			while (stack$1 !== void 0) {
				link2 = stack$1.value;
				stack$1 = stack$1.prev;
				if (link2 !== void 0) {
					next = link2.nextSub;
					continue top;
				}
			}
			break;
		} while (true);
	}
	function startTracking(sub) {
		sub.depsTail = void 0;
		sub.flags = sub.flags & -57 | 4;
		return setActiveSub(sub);
	}
	function endTracking(sub, prevSub) {
		if (activeSub !== sub) warn$2("Active effect was not restored correctly - this is likely a Vue internal bug.");
		activeSub = prevSub;
		const depsTail = sub.depsTail;
		let toRemove = depsTail !== void 0 ? depsTail.nextDep : sub.deps;
		while (toRemove !== void 0) toRemove = unlink(toRemove, sub);
		sub.flags &= -5;
	}
	function flush() {
		while (notifyIndex < notifyBufferLength) {
			const effect = notifyBuffer[notifyIndex];
			notifyBuffer[notifyIndex++] = void 0;
			effect.notify();
		}
		notifyIndex = 0;
		notifyBufferLength = 0;
	}
	function checkDirty(link2, sub) {
		let stack$1;
		let checkDepth = 0;
		top: do {
			const dep = link2.dep;
			const depFlags = dep.flags;
			let dirty = false;
			if (sub.flags & 16) dirty = true;
			else if ((depFlags & 17) === 17) {
				if (dep.update()) {
					const subs = dep.subs;
					if (subs.nextSub !== void 0) shallowPropagate(subs);
					dirty = true;
				}
			} else if ((depFlags & 33) === 33) {
				if (link2.nextSub !== void 0 || link2.prevSub !== void 0) stack$1 = {
					value: link2,
					prev: stack$1
				};
				link2 = dep.deps;
				sub = dep;
				++checkDepth;
				continue;
			}
			if (!dirty && link2.nextDep !== void 0) {
				link2 = link2.nextDep;
				continue;
			}
			while (checkDepth) {
				--checkDepth;
				const firstSub = sub.subs;
				const hasMultipleSubs = firstSub.nextSub !== void 0;
				if (hasMultipleSubs) {
					link2 = stack$1.value;
					stack$1 = stack$1.prev;
				} else link2 = firstSub;
				if (dirty) {
					if (sub.update()) {
						if (hasMultipleSubs) shallowPropagate(firstSub);
						sub = link2.sub;
						continue;
					}
				} else sub.flags &= -33;
				sub = link2.sub;
				if (link2.nextDep !== void 0) {
					link2 = link2.nextDep;
					continue top;
				}
				dirty = false;
			}
			return dirty;
		} while (true);
	}
	function shallowPropagate(link2) {
		do {
			const sub = link2.sub;
			const nextSub = link2.nextSub;
			const subFlags = sub.flags;
			if ((subFlags & 48) === 32) sub.flags = subFlags | 16;
			link2 = nextSub;
		} while (link2 !== void 0);
	}
	function isValidLink(checkLink, sub) {
		const depsTail = sub.depsTail;
		if (depsTail !== void 0) {
			let link2 = sub.deps;
			do {
				if (link2 === checkLink) return true;
				if (link2 === depsTail) break;
				link2 = link2.nextDep;
			} while (link2 !== void 0);
		}
		return false;
	}
	var triggerEventInfos = [];
	function onTrack(sub, debugInfo) {
		if (sub.onTrack) sub.onTrack(extend({ effect: sub }, debugInfo));
	}
	function onTrigger(sub) {
		if (sub.onTrigger) {
			const debugInfo = triggerEventInfos[triggerEventInfos.length - 1];
			sub.onTrigger(extend({ effect: sub }, debugInfo));
		}
	}
	function setupOnTrigger(target) {
		Object.defineProperty(target.prototype, "onTrigger", {
			get() {
				return this._onTrigger;
			},
			set(val) {
				if (val && !this._onTrigger) setupFlagsHandler(this);
				this._onTrigger = val;
			}
		});
	}
	function setupFlagsHandler(target) {
		target._flags = target.flags;
		Object.defineProperty(target, "flags", {
			get() {
				return target._flags;
			},
			set(value) {
				if (!(target._flags & (ReactiveFlags$1.Dirty | ReactiveFlags$1.Pending)) && !!(value & (ReactiveFlags$1.Dirty | ReactiveFlags$1.Pending))) onTrigger(this);
				target._flags = value;
			}
		});
	}
	var Dep = class {
		constructor(map$1, key) {
			this.map = map$1;
			this.key = key;
			this._subs = void 0;
			this.subsTail = void 0;
			this.flags = ReactiveFlags$1.None;
		}
		get subs() {
			return this._subs;
		}
		set subs(value) {
			this._subs = value;
			if (value === void 0) this.map.delete(this.key);
		}
	};
	var targetMap = /* @__PURE__ */ new WeakMap();
	var ITERATE_KEY = Symbol("Object iterate");
	var MAP_KEY_ITERATE_KEY = Symbol("Map keys iterate");
	var ARRAY_ITERATE_KEY = Symbol("Array iterate");
	function track(target, type, key) {
		if (activeSub !== void 0) {
			let depsMap = targetMap.get(target);
			if (!depsMap) targetMap.set(target, depsMap = /* @__PURE__ */ new Map());
			let dep = depsMap.get(key);
			if (!dep) depsMap.set(key, dep = new Dep(depsMap, key));
			onTrack(activeSub, {
				target,
				type,
				key
			});
			link(dep, activeSub);
		}
	}
	function trigger(target, type, key, newValue, oldValue, oldTarget) {
		const depsMap = targetMap.get(target);
		if (!depsMap) return;
		const run = (dep) => {
			if (dep !== void 0 && dep.subs !== void 0) {
				triggerEventInfos.push({
					target,
					type,
					key,
					newValue,
					oldValue,
					oldTarget
				});
				propagate(dep.subs);
				shallowPropagate(dep.subs);
				triggerEventInfos.pop();
			}
		};
		startBatch();
		if (type === "clear") depsMap.forEach(run);
		else {
			const targetIsArray = isArray(target);
			const isArrayIndex = targetIsArray && isIntegerKey(key);
			if (targetIsArray && key === "length") {
				const newLength = Number(newValue);
				depsMap.forEach((dep, key2) => {
					if (key2 === "length" || key2 === ARRAY_ITERATE_KEY || !isSymbol(key2) && key2 >= newLength) run(dep);
				});
			} else {
				if (key !== void 0 || depsMap.has(void 0)) run(depsMap.get(key));
				if (isArrayIndex) run(depsMap.get(ARRAY_ITERATE_KEY));
				switch (type) {
					case "add":
						if (!targetIsArray) {
							run(depsMap.get(ITERATE_KEY));
							if (isMap(target)) run(depsMap.get(MAP_KEY_ITERATE_KEY));
						} else if (isArrayIndex) run(depsMap.get("length"));
						break;
					case "delete":
						if (!targetIsArray) {
							run(depsMap.get(ITERATE_KEY));
							if (isMap(target)) run(depsMap.get(MAP_KEY_ITERATE_KEY));
						}
						break;
					case "set":
						if (isMap(target)) run(depsMap.get(ITERATE_KEY));
						break;
				}
			}
		}
		endBatch();
	}
	function reactiveReadArray(array) {
		const raw = toRaw(array);
		if (raw === array) return raw;
		track(raw, "iterate", ARRAY_ITERATE_KEY);
		return isShallow(array) ? raw : raw.map(toReactive);
	}
	function shallowReadArray(arr) {
		track(arr = toRaw(arr), "iterate", ARRAY_ITERATE_KEY);
		return arr;
	}
	var arrayInstrumentations = {
		__proto__: null,
		[Symbol.iterator]() {
			return iterator(this, Symbol.iterator, toReactive);
		},
		concat(...args) {
			return reactiveReadArray(this).concat(...args.map((x) => isArray(x) ? reactiveReadArray(x) : x));
		},
		entries() {
			return iterator(this, "entries", (value) => {
				value[1] = toReactive(value[1]);
				return value;
			});
		},
		every(fn, thisArg) {
			return apply(this, "every", fn, thisArg, void 0, arguments);
		},
		filter(fn, thisArg) {
			return apply(this, "filter", fn, thisArg, (v) => v.map(toReactive), arguments);
		},
		find(fn, thisArg) {
			return apply(this, "find", fn, thisArg, toReactive, arguments);
		},
		findIndex(fn, thisArg) {
			return apply(this, "findIndex", fn, thisArg, void 0, arguments);
		},
		findLast(fn, thisArg) {
			return apply(this, "findLast", fn, thisArg, toReactive, arguments);
		},
		findLastIndex(fn, thisArg) {
			return apply(this, "findLastIndex", fn, thisArg, void 0, arguments);
		},
		forEach(fn, thisArg) {
			return apply(this, "forEach", fn, thisArg, void 0, arguments);
		},
		includes(...args) {
			return searchProxy(this, "includes", args);
		},
		indexOf(...args) {
			return searchProxy(this, "indexOf", args);
		},
		join(separator) {
			return reactiveReadArray(this).join(separator);
		},
		lastIndexOf(...args) {
			return searchProxy(this, "lastIndexOf", args);
		},
		map(fn, thisArg) {
			return apply(this, "map", fn, thisArg, void 0, arguments);
		},
		pop() {
			return noTracking(this, "pop");
		},
		push(...args) {
			return noTracking(this, "push", args);
		},
		reduce(fn, ...args) {
			return reduce(this, "reduce", fn, args);
		},
		reduceRight(fn, ...args) {
			return reduce(this, "reduceRight", fn, args);
		},
		shift() {
			return noTracking(this, "shift");
		},
		some(fn, thisArg) {
			return apply(this, "some", fn, thisArg, void 0, arguments);
		},
		splice(...args) {
			return noTracking(this, "splice", args);
		},
		toReversed() {
			return reactiveReadArray(this).toReversed();
		},
		toSorted(comparer) {
			return reactiveReadArray(this).toSorted(comparer);
		},
		toSpliced(...args) {
			return reactiveReadArray(this).toSpliced(...args);
		},
		unshift(...args) {
			return noTracking(this, "unshift", args);
		},
		values() {
			return iterator(this, "values", toReactive);
		}
	};
	function iterator(self$1, method, wrapValue) {
		const arr = shallowReadArray(self$1);
		const iter = arr[method]();
		if (arr !== self$1 && !isShallow(self$1)) {
			iter._next = iter.next;
			iter.next = () => {
				const result = iter._next();
				if (result.value) result.value = wrapValue(result.value);
				return result;
			};
		}
		return iter;
	}
	var arrayProto = Array.prototype;
	function apply(self$1, method, fn, thisArg, wrappedRetFn, args) {
		const arr = shallowReadArray(self$1);
		const needsWrap = arr !== self$1 && !isShallow(self$1);
		const methodFn = arr[method];
		if (methodFn !== arrayProto[method]) {
			const result2 = methodFn.apply(self$1, args);
			return needsWrap ? toReactive(result2) : result2;
		}
		let wrappedFn = fn;
		if (arr !== self$1) {
			if (needsWrap) wrappedFn = function(item, index) {
				return fn.call(this, toReactive(item), index, self$1);
			};
			else if (fn.length > 2) wrappedFn = function(item, index) {
				return fn.call(this, item, index, self$1);
			};
		}
		const result = methodFn.call(arr, wrappedFn, thisArg);
		return needsWrap && wrappedRetFn ? wrappedRetFn(result) : result;
	}
	function reduce(self$1, method, fn, args) {
		const arr = shallowReadArray(self$1);
		let wrappedFn = fn;
		if (arr !== self$1) {
			if (!isShallow(self$1)) wrappedFn = function(acc, item, index) {
				return fn.call(this, acc, toReactive(item), index, self$1);
			};
			else if (fn.length > 3) wrappedFn = function(acc, item, index) {
				return fn.call(this, acc, item, index, self$1);
			};
		}
		return arr[method](wrappedFn, ...args);
	}
	function searchProxy(self$1, method, args) {
		const arr = toRaw(self$1);
		track(arr, "iterate", ARRAY_ITERATE_KEY);
		const res = arr[method](...args);
		if ((res === -1 || res === false) && isProxy(args[0])) {
			args[0] = toRaw(args[0]);
			return arr[method](...args);
		}
		return res;
	}
	function noTracking(self$1, method, args = []) {
		startBatch();
		const prevSub = setActiveSub();
		const res = toRaw(self$1)[method].apply(self$1, args);
		setActiveSub(prevSub);
		endBatch();
		return res;
	}
	var isNonTrackableKeys = /* @__PURE__ */ makeMap(`__proto__,__v_isRef,__isVue`);
	var builtInSymbols = new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((key) => key !== "arguments" && key !== "caller").map((key) => Symbol[key]).filter(isSymbol));
	function hasOwnProperty(key) {
		if (!isSymbol(key)) key = String(key);
		const obj = toRaw(this);
		track(obj, "has", key);
		return obj.hasOwnProperty(key);
	}
	var BaseReactiveHandler = class {
		constructor(_isReadonly = false, _isShallow = false) {
			this._isReadonly = _isReadonly;
			this._isShallow = _isShallow;
		}
		get(target, key, receiver) {
			if (key === "__v_skip") return target["__v_skip"];
			const isReadonly2 = this._isReadonly, isShallow2 = this._isShallow;
			if (key === "__v_isReactive") return !isReadonly2;
			else if (key === "__v_isReadonly") return isReadonly2;
			else if (key === "__v_isShallow") return isShallow2;
			else if (key === "__v_raw") {
				if (receiver === (isReadonly2 ? isShallow2 ? shallowReadonlyMap : readonlyMap : isShallow2 ? shallowReactiveMap : reactiveMap).get(target) || Object.getPrototypeOf(target) === Object.getPrototypeOf(receiver)) return target;
				return;
			}
			const targetIsArray = isArray(target);
			if (!isReadonly2) {
				let fn;
				if (targetIsArray && (fn = arrayInstrumentations[key])) return fn;
				if (key === "hasOwnProperty") return hasOwnProperty;
			}
			const wasRef = isRef(target);
			const res = Reflect.get(target, key, wasRef ? target : receiver);
			if (wasRef && key !== "value") return res;
			if (isSymbol(key) ? builtInSymbols.has(key) : isNonTrackableKeys(key)) return res;
			if (!isReadonly2) track(target, "get", key);
			if (isShallow2) return res;
			if (isRef(res)) return targetIsArray && isIntegerKey(key) ? res : res.value;
			if (isObject(res)) return isReadonly2 ? readonly(res) : reactive(res);
			return res;
		}
	};
	var MutableReactiveHandler = class extends BaseReactiveHandler {
		constructor(isShallow2 = false) {
			super(false, isShallow2);
		}
		set(target, key, value, receiver) {
			let oldValue = target[key];
			if (!this._isShallow) {
				const isOldValueReadonly = isReadonly(oldValue);
				if (!isShallow(value) && !isReadonly(value)) {
					oldValue = toRaw(oldValue);
					value = toRaw(value);
				}
				if (!isArray(target) && isRef(oldValue) && !isRef(value)) if (isOldValueReadonly) return false;
				else {
					oldValue.value = value;
					return true;
				}
			}
			const hadKey = isArray(target) && isIntegerKey(key) ? Number(key) < target.length : hasOwn(target, key);
			const result = Reflect.set(target, key, value, isRef(target) ? target : receiver);
			if (target === toRaw(receiver)) {
				if (!hadKey) trigger(target, "add", key, value);
				else if (hasChanged(value, oldValue)) trigger(target, "set", key, value, oldValue);
			}
			return result;
		}
		deleteProperty(target, key) {
			const hadKey = hasOwn(target, key);
			const oldValue = target[key];
			const result = Reflect.deleteProperty(target, key);
			if (result && hadKey) trigger(target, "delete", key, void 0, oldValue);
			return result;
		}
		has(target, key) {
			const result = Reflect.has(target, key);
			if (!isSymbol(key) || !builtInSymbols.has(key)) track(target, "has", key);
			return result;
		}
		ownKeys(target) {
			track(target, "iterate", isArray(target) ? "length" : ITERATE_KEY);
			return Reflect.ownKeys(target);
		}
	};
	var ReadonlyReactiveHandler = class extends BaseReactiveHandler {
		constructor(isShallow2 = false) {
			super(true, isShallow2);
		}
		set(target, key) {
			warn$2(`Set operation on key "${String(key)}" failed: target is readonly.`, target);
			return true;
		}
		deleteProperty(target, key) {
			warn$2(`Delete operation on key "${String(key)}" failed: target is readonly.`, target);
			return true;
		}
	};
	var mutableHandlers = /* @__PURE__ */ new MutableReactiveHandler();
	var readonlyHandlers = /* @__PURE__ */ new ReadonlyReactiveHandler();
	var shallowReadonlyHandlers = /* @__PURE__ */ new ReadonlyReactiveHandler(true);
	var toShallow = (value) => value;
	var getProto = (v) => Reflect.getPrototypeOf(v);
	function createIterableMethod(method, isReadonly2, isShallow2) {
		return function(...args) {
			const target = this["__v_raw"];
			const rawTarget = toRaw(target);
			const targetIsMap = isMap(rawTarget);
			const isPair = method === "entries" || method === Symbol.iterator && targetIsMap;
			const isKeyOnly = method === "keys" && targetIsMap;
			const innerIterator = target[method](...args);
			const wrap = isShallow2 ? toShallow : isReadonly2 ? toReadonly : toReactive;
			!isReadonly2 && track(rawTarget, "iterate", isKeyOnly ? MAP_KEY_ITERATE_KEY : ITERATE_KEY);
			return {
				next() {
					const { value, done } = innerIterator.next();
					return done ? {
						value,
						done
					} : {
						value: isPair ? [wrap(value[0]), wrap(value[1])] : wrap(value),
						done
					};
				},
				[Symbol.iterator]() {
					return this;
				}
			};
		};
	}
	function createReadonlyMethod(type) {
		return function(...args) {
			{
				const key = args[0] ? `on key "${args[0]}" ` : ``;
				warn$2(`${capitalize(type)} operation ${key}failed: target is readonly.`, toRaw(this));
			}
			return type === "delete" ? false : type === "clear" ? void 0 : this;
		};
	}
	function createInstrumentations(readonly$1, shallow) {
		const instrumentations = {
			get(key) {
				const target = this["__v_raw"];
				const rawTarget = toRaw(target);
				const rawKey = toRaw(key);
				if (!readonly$1) {
					if (hasChanged(key, rawKey)) track(rawTarget, "get", key);
					track(rawTarget, "get", rawKey);
				}
				const { has } = getProto(rawTarget);
				const wrap = shallow ? toShallow : readonly$1 ? toReadonly : toReactive;
				if (has.call(rawTarget, key)) return wrap(target.get(key));
				else if (has.call(rawTarget, rawKey)) return wrap(target.get(rawKey));
				else if (target !== rawTarget) target.get(key);
			},
			get size() {
				const target = this["__v_raw"];
				!readonly$1 && track(toRaw(target), "iterate", ITERATE_KEY);
				return Reflect.get(target, "size", target);
			},
			has(key) {
				const target = this["__v_raw"];
				const rawTarget = toRaw(target);
				const rawKey = toRaw(key);
				if (!readonly$1) {
					if (hasChanged(key, rawKey)) track(rawTarget, "has", key);
					track(rawTarget, "has", rawKey);
				}
				return key === rawKey ? target.has(key) : target.has(key) || target.has(rawKey);
			},
			forEach(callback, thisArg) {
				const observed = this;
				const target = observed["__v_raw"];
				const rawTarget = toRaw(target);
				const wrap = shallow ? toShallow : readonly$1 ? toReadonly : toReactive;
				!readonly$1 && track(rawTarget, "iterate", ITERATE_KEY);
				return target.forEach((value, key) => {
					return callback.call(thisArg, wrap(value), wrap(key), observed);
				});
			}
		};
		extend(instrumentations, readonly$1 ? {
			add: createReadonlyMethod("add"),
			set: createReadonlyMethod("set"),
			delete: createReadonlyMethod("delete"),
			clear: createReadonlyMethod("clear")
		} : {
			add(value) {
				if (!shallow && !isShallow(value) && !isReadonly(value)) value = toRaw(value);
				const target = toRaw(this);
				if (!getProto(target).has.call(target, value)) {
					target.add(value);
					trigger(target, "add", value, value);
				}
				return this;
			},
			set(key, value) {
				if (!shallow && !isShallow(value) && !isReadonly(value)) value = toRaw(value);
				const target = toRaw(this);
				const { has, get } = getProto(target);
				let hadKey = has.call(target, key);
				if (!hadKey) {
					key = toRaw(key);
					hadKey = has.call(target, key);
				} else checkIdentityKeys(target, has, key);
				const oldValue = get.call(target, key);
				target.set(key, value);
				if (!hadKey) trigger(target, "add", key, value);
				else if (hasChanged(value, oldValue)) trigger(target, "set", key, value, oldValue);
				return this;
			},
			delete(key) {
				const target = toRaw(this);
				const { has, get } = getProto(target);
				let hadKey = has.call(target, key);
				if (!hadKey) {
					key = toRaw(key);
					hadKey = has.call(target, key);
				} else checkIdentityKeys(target, has, key);
				const oldValue = get ? get.call(target, key) : void 0;
				const result = target.delete(key);
				if (hadKey) trigger(target, "delete", key, void 0, oldValue);
				return result;
			},
			clear() {
				const target = toRaw(this);
				const hadItems = target.size !== 0;
				const oldTarget = isMap(target) ? new Map(target) : new Set(target);
				const result = target.clear();
				if (hadItems) trigger(target, "clear", void 0, void 0, oldTarget);
				return result;
			}
		});
		[
			"keys",
			"values",
			"entries",
			Symbol.iterator
		].forEach((method) => {
			instrumentations[method] = createIterableMethod(method, readonly$1, shallow);
		});
		return instrumentations;
	}
	function createInstrumentationGetter(isReadonly2, shallow) {
		const instrumentations = createInstrumentations(isReadonly2, shallow);
		return (target, key, receiver) => {
			if (key === "__v_isReactive") return !isReadonly2;
			else if (key === "__v_isReadonly") return isReadonly2;
			else if (key === "__v_raw") return target;
			return Reflect.get(hasOwn(instrumentations, key) && key in target ? instrumentations : target, key, receiver);
		};
	}
	var mutableCollectionHandlers = { get: /* @__PURE__ */ createInstrumentationGetter(false, false) };
	var readonlyCollectionHandlers = { get: /* @__PURE__ */ createInstrumentationGetter(true, false) };
	var shallowReadonlyCollectionHandlers = { get: /* @__PURE__ */ createInstrumentationGetter(true, true) };
	function checkIdentityKeys(target, has, key) {
		const rawKey = toRaw(key);
		if (rawKey !== key && has.call(target, rawKey)) {
			const type = toRawType(target);
			warn$2(`Reactive ${type} contains both the raw and reactive versions of the same object${type === `Map` ? ` as keys` : ``}, which can lead to inconsistencies. Avoid differentiating between the raw and reactive versions of an object and only use the reactive version if possible.`);
		}
	}
	var reactiveMap = /* @__PURE__ */ new WeakMap();
	var shallowReactiveMap = /* @__PURE__ */ new WeakMap();
	var readonlyMap = /* @__PURE__ */ new WeakMap();
	var shallowReadonlyMap = /* @__PURE__ */ new WeakMap();
	function targetTypeMap(rawType) {
		switch (rawType) {
			case "Object":
			case "Array": return 1;
			case "Map":
			case "Set":
			case "WeakMap":
			case "WeakSet": return 2;
			default: return 0;
		}
	}
	function getTargetType(value) {
		return value["__v_skip"] || !Object.isExtensible(value) ? 0 : targetTypeMap(toRawType(value));
	}
	function reactive(target) {
		if (isReadonly(target)) return target;
		return createReactiveObject(target, false, mutableHandlers, mutableCollectionHandlers, reactiveMap);
	}
	function readonly(target) {
		return createReactiveObject(target, true, readonlyHandlers, readonlyCollectionHandlers, readonlyMap);
	}
	function shallowReadonly(target) {
		return createReactiveObject(target, true, shallowReadonlyHandlers, shallowReadonlyCollectionHandlers, shallowReadonlyMap);
	}
	function createReactiveObject(target, isReadonly2, baseHandlers, collectionHandlers, proxyMap) {
		if (!isObject(target)) {
			warn$2(`value cannot be made ${isReadonly2 ? "readonly" : "reactive"}: ${String(target)}`);
			return target;
		}
		if (target["__v_raw"] && !(isReadonly2 && target["__v_isReactive"])) return target;
		const targetType = getTargetType(target);
		if (targetType === 0) return target;
		const existingProxy = proxyMap.get(target);
		if (existingProxy) return existingProxy;
		const proxy = new Proxy(target, targetType === 2 ? collectionHandlers : baseHandlers);
		proxyMap.set(target, proxy);
		return proxy;
	}
	function isReactive(value) {
		if (isReadonly(value)) return isReactive(value["__v_raw"]);
		return !!(value && value["__v_isReactive"]);
	}
	function isReadonly(value) {
		return !!(value && value["__v_isReadonly"]);
	}
	function isShallow(value) {
		return !!(value && value["__v_isShallow"]);
	}
	function isProxy(value) {
		return value ? !!value["__v_raw"] : false;
	}
	function toRaw(observed) {
		const raw = observed && observed["__v_raw"];
		return raw ? toRaw(raw) : observed;
	}
	function markRaw(value) {
		if (!hasOwn(value, "__v_skip") && Object.isExtensible(value)) def(value, "__v_skip", true);
		return value;
	}
	var toReactive = (value) => isObject(value) ? reactive(value) : value;
	var toReadonly = (value) => isObject(value) ? readonly(value) : value;
	function isRef(r) {
		return r ? r["__v_isRef"] === true : false;
	}
	function unref(ref2) {
		return isRef(ref2) ? ref2.value : ref2;
	}
	var shallowUnwrapHandlers = {
		get: (target, key, receiver) => key === "__v_raw" ? target : unref(Reflect.get(target, key, receiver)),
		set: (target, key, value, receiver) => {
			const oldValue = target[key];
			if (isRef(oldValue) && !isRef(value)) {
				oldValue.value = value;
				return true;
			} else return Reflect.set(target, key, value, receiver);
		}
	};
	function proxyRefs(objectWithRefs) {
		return isReactive(objectWithRefs) ? objectWithRefs : new Proxy(objectWithRefs, shallowUnwrapHandlers);
	}
	var ReactiveEffect = class {
		constructor(fn) {
			this.deps = void 0;
			this.depsTail = void 0;
			this.subs = void 0;
			this.subsTail = void 0;
			this.flags = ReactiveFlags$1.Watching | ReactiveFlags$1.Dirty;
			this.cleanups = [];
			this.cleanupsLength = 0;
			if (fn !== void 0) this.fn = fn;
			if (activeEffectScope) link(this, activeEffectScope);
		}
		fn() {}
		get active() {
			return !(this.flags & 1024);
		}
		pause() {
			this.flags |= 256;
		}
		resume() {
			if ((this.flags &= -257) & (ReactiveFlags$1.Dirty | ReactiveFlags$1.Pending)) this.notify();
		}
		notify() {
			if (!(this.flags & 256) && this.dirty) this.run();
		}
		run() {
			if (!this.active) return this.fn();
			cleanup(this);
			const prevSub = startTracking(this);
			try {
				return this.fn();
			} finally {
				endTracking(this, prevSub);
				const flags = this.flags;
				if ((flags & (ReactiveFlags$1.Recursed | 128)) === (ReactiveFlags$1.Recursed | 128)) {
					this.flags = flags & ~ReactiveFlags$1.Recursed;
					this.notify();
				}
			}
		}
		stop() {
			if (!this.active) return;
			this.flags = 1024;
			let dep = this.deps;
			while (dep !== void 0) dep = unlink(dep, this);
			const sub = this.subs;
			if (sub !== void 0) unlink(sub);
			cleanup(this);
		}
		get dirty() {
			const flags = this.flags;
			if (flags & ReactiveFlags$1.Dirty) return true;
			if (flags & ReactiveFlags$1.Pending) if (checkDirty(this.deps, this)) {
				this.flags = flags | ReactiveFlags$1.Dirty;
				return true;
			} else this.flags = flags & ~ReactiveFlags$1.Pending;
			return false;
		}
	};
	setupOnTrigger(ReactiveEffect);
	function cleanup(sub) {
		const l = sub.cleanupsLength;
		if (l) {
			for (let i = 0; i < l; i++) sub.cleanups[i]();
			sub.cleanupsLength = 0;
		}
	}
	var activeEffectScope;
	function setCurrentScope(scope) {
		try {
			return activeEffectScope;
		} finally {
			activeEffectScope = scope;
		}
	}
	var ComputedRefImpl = class {
		constructor(fn, setter) {
			this.fn = fn;
			this.setter = setter;
			this._value = void 0;
			this.subs = void 0;
			this.subsTail = void 0;
			this.deps = void 0;
			this.depsTail = void 0;
			this.flags = ReactiveFlags$1.Mutable | ReactiveFlags$1.Dirty;
			this.__v_isRef = true;
			this["__v_isReadonly"] = !setter;
		}
		get effect() {
			return this;
		}
		get dep() {
			return this;
		}
		get _dirty() {
			const flags = this.flags;
			if (flags & ReactiveFlags$1.Dirty) return true;
			if (flags & ReactiveFlags$1.Pending) if (checkDirty(this.deps, this)) {
				this.flags = flags | ReactiveFlags$1.Dirty;
				return true;
			} else this.flags = flags & ~ReactiveFlags$1.Pending;
			return false;
		}
		set _dirty(v) {
			if (v) this.flags |= ReactiveFlags$1.Dirty;
			else this.flags &= ~(ReactiveFlags$1.Dirty | ReactiveFlags$1.Pending);
		}
		get value() {
			const flags = this.flags;
			if (flags & ReactiveFlags$1.Dirty || flags & ReactiveFlags$1.Pending && checkDirty(this.deps, this)) {
				if (this.update()) {
					const subs = this.subs;
					if (subs !== void 0) shallowPropagate(subs);
				}
			} else if (flags & ReactiveFlags$1.Pending) this.flags = flags & ~ReactiveFlags$1.Pending;
			if (activeSub !== void 0) {
				onTrack(activeSub, {
					target: this,
					type: "get",
					key: "value"
				});
				link(this, activeSub);
			} else if (activeEffectScope !== void 0) link(this, activeEffectScope);
			return this._value;
		}
		set value(newValue) {
			if (this.setter) this.setter(newValue);
			else warn$2("Write operation failed: computed value is readonly");
		}
		update() {
			const prevSub = startTracking(this);
			try {
				const oldValue = this._value;
				const newValue = this.fn(oldValue);
				if (hasChanged(oldValue, newValue)) {
					this._value = newValue;
					return true;
				}
				return false;
			} finally {
				endTracking(this, prevSub);
			}
		}
	};
	setupOnTrigger(ComputedRefImpl);
	var INITIAL_WATCHER_VALUE = {};
	var activeWatcher = void 0;
	function onWatcherCleanup(cleanupFn, failSilently = false, owner = activeWatcher) {
		if (owner) {
			const { call } = owner.options;
			if (call) owner.cleanups[owner.cleanupsLength++] = () => call(cleanupFn, 4);
			else owner.cleanups[owner.cleanupsLength++] = cleanupFn;
		} else if (!failSilently) warn$2(`onWatcherCleanup() was called when there was no active watcher to associate with.`);
	}
	var WatcherEffect = class extends ReactiveEffect {
		constructor(source, cb, options = EMPTY_OBJ) {
			const { deep, once, call, onWarn } = options;
			let getter;
			let forceTrigger = false;
			let isMultiSource = false;
			if (isRef(source)) {
				getter = () => source.value;
				forceTrigger = isShallow(source);
			} else if (isReactive(source)) {
				getter = () => reactiveGetter(source, deep);
				forceTrigger = true;
			} else if (isArray(source)) {
				isMultiSource = true;
				forceTrigger = source.some((s) => isReactive(s) || isShallow(s));
				getter = () => source.map((s) => {
					if (isRef(s)) return s.value;
					else if (isReactive(s)) return reactiveGetter(s, deep);
					else if (isFunction(s)) return call ? call(s, 2) : s();
					else warnInvalidSource(s, onWarn);
				});
			} else if (isFunction(source)) if (cb) getter = call ? () => call(source, 2) : source;
			else getter = () => {
				if (this.cleanupsLength) {
					const prevSub = setActiveSub();
					try {
						cleanup(this);
					} finally {
						setActiveSub(prevSub);
					}
				}
				const currentEffect = activeWatcher;
				activeWatcher = this;
				try {
					return call ? call(source, 3, [this.boundCleanup]) : source(this.boundCleanup);
				} finally {
					activeWatcher = currentEffect;
				}
			};
			else {
				getter = NOOP;
				warnInvalidSource(source, onWarn);
			}
			if (cb && deep) {
				const baseGetter = getter;
				const depth = deep === true ? Infinity : deep;
				getter = () => traverse(baseGetter(), depth);
			}
			super(getter);
			this.cb = cb;
			this.options = options;
			this.boundCleanup = (fn) => onWatcherCleanup(fn, false, this);
			this.forceTrigger = forceTrigger;
			this.isMultiSource = isMultiSource;
			if (once && cb) {
				const _cb = cb;
				cb = (...args) => {
					_cb(...args);
					this.stop();
				};
			}
			this.cb = cb;
			this.oldValue = isMultiSource ? new Array(source.length).fill(INITIAL_WATCHER_VALUE) : INITIAL_WATCHER_VALUE;
			this.onTrack = options.onTrack;
			this.onTrigger = options.onTrigger;
		}
		run(initialRun = false) {
			const oldValue = this.oldValue;
			const newValue = this.oldValue = super.run();
			if (!this.cb) return;
			const { immediate, deep, call } = this.options;
			if (initialRun && !immediate) return;
			if (deep || this.forceTrigger || (this.isMultiSource ? newValue.some((v, i) => hasChanged(v, oldValue[i])) : hasChanged(newValue, oldValue))) {
				cleanup(this);
				const currentWatcher = activeWatcher;
				activeWatcher = this;
				try {
					const args = [
						newValue,
						oldValue === INITIAL_WATCHER_VALUE ? void 0 : this.isMultiSource && oldValue[0] === INITIAL_WATCHER_VALUE ? [] : oldValue,
						this.boundCleanup
					];
					call ? call(this.cb, 3, args) : this.cb(...args);
				} finally {
					activeWatcher = currentWatcher;
				}
			}
		}
	};
	function reactiveGetter(source, deep) {
		if (deep) return source;
		if (isShallow(source) || deep === false || deep === 0) return traverse(source, 1);
		return traverse(source);
	}
	function warnInvalidSource(s, onWarn) {
		(onWarn || warn$2)(`Invalid watch source: `, s, `A watch source can only be a getter/effect function, a ref, a reactive object, or an array of these types.`);
	}
	function traverse(value, depth = Infinity, seen) {
		if (depth <= 0 || !isObject(value) || value["__v_skip"]) return value;
		seen = seen || /* @__PURE__ */ new Set();
		if (seen.has(value)) return value;
		seen.add(value);
		depth--;
		if (isRef(value)) traverse(value.value, depth, seen);
		else if (isArray(value)) for (let i = 0; i < value.length; i++) traverse(value[i], depth, seen);
		else if (isSet(value) || isMap(value)) value.forEach((v) => {
			traverse(v, depth, seen);
		});
		else if (isPlainObject(value)) {
			for (const key in value) traverse(value[key], depth, seen);
			for (const key of Object.getOwnPropertySymbols(value)) if (Object.prototype.propertyIsEnumerable.call(value, key)) traverse(value[key], depth, seen);
		}
		return value;
	}
	var stack = [];
	function pushWarningContext(ctx) {
		stack.push(ctx);
	}
	function popWarningContext() {
		stack.pop();
	}
	var isWarning = false;
	function warn$1(msg, ...args) {
		if (isWarning) return;
		isWarning = true;
		const prevSub = setActiveSub();
		const entry = stack.length ? stack[stack.length - 1] : null;
		const instance = isVNode(entry) ? entry.component : entry;
		const appWarnHandler = instance && instance.appContext.config.warnHandler;
		const trace = getComponentTrace();
		if (appWarnHandler) callWithErrorHandling(appWarnHandler, instance, 11, [
			msg + args.map((a) => {
				var _a, _b;
				return (_b = (_a = a.toString) == null ? void 0 : _a.call(a)) != null ? _b : JSON.stringify(a);
			}).join(""),
			instance && instance.proxy || instance,
			trace.map(({ ctx }) => `at <${formatComponentName(instance, ctx.type)}>`).join("\n"),
			trace
		]);
		else {
			const warnArgs = [`[Vue warn]: ${msg}`, ...args];
			if (trace.length && true) warnArgs.push(`
`, ...formatTrace(trace));
			console.warn(...warnArgs);
		}
		setActiveSub(prevSub);
		isWarning = false;
	}
	function getComponentTrace() {
		let currentCtx = stack[stack.length - 1];
		if (!currentCtx) return [];
		const normalizedStack = [];
		while (currentCtx) {
			const last = normalizedStack[0];
			if (last && last.ctx === currentCtx) last.recurseCount++;
			else normalizedStack.push({
				ctx: currentCtx,
				recurseCount: 0
			});
			if (isVNode(currentCtx)) {
				const parent = currentCtx.component && currentCtx.component.parent;
				currentCtx = parent && parent.vnode || parent;
			} else currentCtx = currentCtx.parent;
		}
		return normalizedStack;
	}
	function formatTrace(trace) {
		const logs = [];
		trace.forEach((entry, i) => {
			logs.push(...i === 0 ? [] : [`
`], ...formatTraceEntry(entry));
		});
		return logs;
	}
	function formatTraceEntry({ ctx, recurseCount }) {
		const postfix = recurseCount > 0 ? `... (${recurseCount} recursive calls)` : ``;
		const instance = isVNode(ctx) ? ctx.component : ctx;
		const isRoot = instance ? instance.parent == null : false;
		const open = ` at <${formatComponentName(instance, ctx.type, isRoot)}`;
		const close = `>` + postfix;
		return ctx.props ? [
			open,
			...formatProps(ctx.props),
			close
		] : [open + close];
	}
	function formatProps(props) {
		const res = [];
		const keys = Object.keys(props);
		keys.slice(0, 3).forEach((key) => {
			res.push(...formatProp(key, props[key]));
		});
		if (keys.length > 3) res.push(` ...`);
		return res;
	}
	function formatProp(key, value, raw) {
		if (isString(value)) {
			value = JSON.stringify(value);
			return raw ? value : [`${key}=${value}`];
		} else if (typeof value === "number" || typeof value === "boolean" || value == null) return raw ? value : [`${key}=${value}`];
		else if (isRef(value)) {
			value = formatProp(key, toRaw(value.value), true);
			return raw ? value : [
				`${key}=Ref<`,
				value,
				`>`
			];
		} else if (isFunction(value)) return [`${key}=fn${value.name ? `<${value.name}>` : ``}`];
		else {
			value = toRaw(value);
			return raw ? value : [`${key}=`, value];
		}
	}
	var ErrorTypeStrings$1 = {
		["sp"]: "serverPrefetch hook",
		["bc"]: "beforeCreate hook",
		["c"]: "created hook",
		["bm"]: "beforeMount hook",
		["m"]: "mounted hook",
		["bu"]: "beforeUpdate hook",
		["u"]: "updated",
		["bum"]: "beforeUnmount hook",
		["um"]: "unmounted hook",
		["a"]: "activated hook",
		["da"]: "deactivated hook",
		["ec"]: "errorCaptured hook",
		["rtc"]: "renderTracked hook",
		["rtg"]: "renderTriggered hook",
		[0]: "setup function",
		[1]: "render function",
		[2]: "watcher getter",
		[3]: "watcher callback",
		[4]: "watcher cleanup function",
		[5]: "native event handler",
		[6]: "component event handler",
		[7]: "vnode hook",
		[8]: "directive hook",
		[9]: "transition hook",
		[10]: "app errorHandler",
		[11]: "app warnHandler",
		[12]: "ref function",
		[13]: "async component loader",
		[14]: "scheduler flush",
		[15]: "component update",
		[16]: "app unmount cleanup function"
	};
	function callWithErrorHandling(fn, instance, type, args) {
		try {
			return args ? fn(...args) : fn();
		} catch (err) {
			handleError(err, instance, type);
		}
	}
	function callWithAsyncErrorHandling(fn, instance, type, args) {
		if (isFunction(fn)) {
			const res = callWithErrorHandling(fn, instance, type, args);
			if (res && isPromise(res)) res.catch((err) => {
				handleError(err, instance, type);
			});
			return res;
		}
		if (isArray(fn)) {
			const values = [];
			for (let i = 0; i < fn.length; i++) values.push(callWithAsyncErrorHandling(fn[i], instance, type, args));
			return values;
		} else warn$1(`Invalid value type passed to callWithAsyncErrorHandling(): ${typeof fn}`);
	}
	function handleError(err, instance, type, throwInDev = true) {
		const { errorHandler, throwUnhandledErrorInProduction } = instance && instance.appContext.config || EMPTY_OBJ;
		if (instance) {
			let cur = instance.parent;
			const exposedInstance = instance.proxy || instance;
			const errorInfo = ErrorTypeStrings$1[type];
			while (cur) {
				const errorCapturedHooks = cur.ec;
				if (errorCapturedHooks) {
					for (let i = 0; i < errorCapturedHooks.length; i++) if (errorCapturedHooks[i](err, exposedInstance, errorInfo) === false) return;
				}
				cur = cur.parent;
			}
			if (errorHandler) {
				const prevSub = setActiveSub();
				callWithErrorHandling(errorHandler, null, 10, [
					err,
					exposedInstance,
					errorInfo
				]);
				setActiveSub(prevSub);
				return;
			}
		}
		logError(err, type, instance, throwInDev, throwUnhandledErrorInProduction);
	}
	function logError(err, type, instance, throwInDev = true, throwInProd = false) {
		{
			const info = ErrorTypeStrings$1[type];
			if (instance) pushWarningContext(instance);
			warn$1(`Unhandled error${info ? ` during execution of ${info}` : ``}`);
			if (instance) popWarningContext();
			if (throwInDev) throw err;
			else console.error(err);
		}
	}
	var jobs = [];
	var postJobs = [];
	var activePostJobs = null;
	var currentFlushPromise = null;
	var jobsLength = 0;
	var flushIndex = 0;
	var postFlushIndex = 0;
	var resolvedPromise = /* @__PURE__ */ Promise.resolve();
	var RECURSION_LIMIT = 100;
	function nextTick(fn) {
		const p = currentFlushPromise || resolvedPromise;
		return fn ? p.then(this ? fn.bind(this) : fn) : p;
	}
	function findInsertionIndex(order, queue, start, end) {
		while (start < end) {
			const middle = start + end >>> 1;
			if (queue[middle].order <= order) start = middle + 1;
			else end = middle;
		}
		return start;
	}
	function queueJob(job, id, isPre = false) {
		if (queueJobWorker(job, id === void 0 ? isPre ? -2 : Infinity : isPre ? id * 2 : id * 2 + 1, jobs, jobsLength, flushIndex)) {
			jobsLength++;
			queueFlush();
		}
	}
	function queueJobWorker(job, order, queue, length, flushIndex2) {
		const flags = job.flags;
		if (!(flags & 1)) {
			job.flags = flags | 1;
			job.order = order;
			if (flushIndex2 === length || order >= queue[length - 1].order) queue[length] = job;
			else queue.splice(findInsertionIndex(order, queue, flushIndex2, length), 0, job);
			return true;
		}
		return false;
	}
	var doFlushJobs = () => {
		try {
			flushJobs();
		} catch (e) {
			currentFlushPromise = null;
			throw e;
		}
	};
	function queueFlush() {
		if (!currentFlushPromise) currentFlushPromise = resolvedPromise.then(doFlushJobs);
	}
	function queuePostFlushCb(jobs2, id = Infinity) {
		if (!isArray(jobs2)) if (activePostJobs && id === -1) activePostJobs.splice(postFlushIndex, 0, jobs2);
		else queueJobWorker(jobs2, id, postJobs, postJobs.length, 0);
		else for (const job of jobs2) queueJobWorker(job, id, postJobs, postJobs.length, 0);
		queueFlush();
	}
	function flushPostFlushCbs(seen) {
		if (postJobs.length) {
			if (activePostJobs) {
				activePostJobs.push(...postJobs);
				postJobs.length = 0;
				return;
			}
			activePostJobs = postJobs;
			postJobs = [];
			seen = seen || /* @__PURE__ */ new Map();
			while (postFlushIndex < activePostJobs.length) {
				const cb = activePostJobs[postFlushIndex++];
				if (checkRecursiveUpdates(seen, cb)) continue;
				if (cb.flags & 2) cb.flags &= -2;
				if (!(cb.flags & 4)) try {
					cb();
				} finally {
					cb.flags &= -2;
				}
			}
			activePostJobs = null;
			postFlushIndex = 0;
		}
	}
	function flushJobs(seen) {
		seen || (seen = /* @__PURE__ */ new Map());
		try {
			while (flushIndex < jobsLength) {
				const job = jobs[flushIndex];
				jobs[flushIndex++] = void 0;
				if (!(job.flags & 4)) {
					if (checkRecursiveUpdates(seen, job)) continue;
					if (job.flags & 2) job.flags &= -2;
					try {
						job();
					} catch (err) {
						handleError(err, job.i, job.i ? 15 : 14);
					} finally {
						if (!(job.flags & 2)) job.flags &= -2;
					}
				}
			}
		} finally {
			while (flushIndex < jobsLength) {
				jobs[flushIndex].flags &= -2;
				jobs[flushIndex++] = void 0;
			}
			flushIndex = 0;
			jobsLength = 0;
			flushPostFlushCbs(seen);
			currentFlushPromise = null;
			if (jobsLength || postJobs.length) flushJobs(seen);
		}
	}
	function checkRecursiveUpdates(seen, fn) {
		const count = seen.get(fn) || 0;
		if (count > RECURSION_LIMIT) {
			const instance = fn.i;
			const componentName = instance && getComponentName(instance.type);
			handleError(`Maximum recursive updates exceeded${componentName ? ` in component <${componentName}>` : ``}. This means you have a reactive effect that is mutating its own dependencies and thus recursively triggering itself. Possible sources include component template, render function, updated hook or watcher source function.`, null, 10);
			return true;
		}
		seen.set(fn, count + 1);
		return false;
	}
	var hmrDirtyComponents = /* @__PURE__ */ new Map();
	getGlobalThis().__VUE_HMR_RUNTIME__ = {
		createRecord: tryWrap(createRecord),
		rerender: tryWrap(rerender),
		reload: tryWrap(reload)
	};
	var map = /* @__PURE__ */ new Map();
	function createRecord(id, initialDef) {
		if (map.has(id)) return false;
		map.set(id, {
			initialDef: normalizeClassComponent(initialDef),
			instances: /* @__PURE__ */ new Set()
		});
		return true;
	}
	function normalizeClassComponent(component) {
		return isClassComponent(component) ? component.__vccOpts : component;
	}
	function rerender(id, newRender) {
		const record = map.get(id);
		if (!record) return;
		record.initialDef.render = newRender;
		[...record.instances].forEach((instance) => {
			if (newRender) {
				instance.render = newRender;
				normalizeClassComponent(instance.type).render = newRender;
			}
			if (instance.vapor) instance.hmrRerender();
			else {
				const i = instance;
				i.renderCache = [];
				i.effect.run();
			}
			nextTick(() => {});
		});
	}
	function reload(id, newComp) {
		const record = map.get(id);
		if (!record) return;
		newComp = normalizeClassComponent(newComp);
		updateComponentDef(record.initialDef, newComp);
		const instances = [...record.instances];
		if (newComp.__vapor) for (const instance of instances) instance.hmrReload(newComp);
		else for (const instance of instances) {
			const oldComp = normalizeClassComponent(instance.type);
			let dirtyInstances = hmrDirtyComponents.get(oldComp);
			if (!dirtyInstances) {
				if (oldComp !== record.initialDef) updateComponentDef(oldComp, newComp);
				hmrDirtyComponents.set(oldComp, dirtyInstances = /* @__PURE__ */ new Set());
			}
			dirtyInstances.add(instance);
			instance.appContext.propsCache.delete(instance.type);
			instance.appContext.emitsCache.delete(instance.type);
			instance.appContext.optionsCache.delete(instance.type);
			if (instance.ceReload) {
				dirtyInstances.add(instance);
				instance.ceReload(newComp.styles);
				dirtyInstances.delete(instance);
			} else if (instance.parent) queueJob(() => {
				const parent = instance.parent;
				if (parent.vapor) parent.hmrRerender();
				else parent.effect.run();
				nextTick(() => {});
				dirtyInstances.delete(instance);
			});
			else if (instance.appContext.reload) instance.appContext.reload();
			else if (typeof window !== "undefined") window.location.reload();
			else console.warn("[HMR] Root or manually mounted instance modified. Full reload required.");
			if (instance.root.ce && instance !== instance.root) instance.root.ce._removeChildStyle(oldComp);
		}
		queuePostFlushCb(() => {
			hmrDirtyComponents.clear();
		});
	}
	function updateComponentDef(oldComp, newComp) {
		extend(oldComp, newComp);
		for (const key in oldComp) if (key !== "__file" && !(key in newComp)) delete oldComp[key];
	}
	function tryWrap(fn) {
		return (id, arg) => {
			try {
				return fn(id, arg);
			} catch (e) {
				console.error(e);
				console.warn(`[HMR] Something went wrong during Vue component hot-reload. Full reload required.`);
			}
		};
	}
	var currentRenderingInstance = null;
	getGlobalThis().requestIdleCallback;
	getGlobalThis().cancelIdleCallback;
	function injectHook(type, hook, target = currentInstance, prepend = false) {
		if (target) {
			const hooks = target[type] || (target[type] = []);
			const wrappedHook = hook.__weh || (hook.__weh = (...args) => {
				const prevSub = setActiveSub();
				const prev = setCurrentInstance(target);
				try {
					return callWithAsyncErrorHandling(hook, target, type, args);
				} finally {
					setCurrentInstance(...prev);
					setActiveSub(prevSub);
				}
			});
			if (prepend) hooks.unshift(wrappedHook);
			else hooks.push(wrappedHook);
			return wrappedHook;
		} else warn$1(`${toHandlerKey(ErrorTypeStrings$1[type].replace(/ hook$/, ""))} is called when there is no active component instance to be associated with. Lifecycle injection APIs can only be used during execution of setup(). If you are using async setup(), make sure to register lifecycle hooks before the first await statement.`);
	}
	var createHook = (lifecycle) => (hook, target = currentInstance) => {
		if (!isInSSRComponentSetup || lifecycle === "sp") injectHook(lifecycle, (...args) => hook(...args), target);
	};
	createHook("bm");
	createHook("m");
	createHook("bu");
	createHook("u");
	createHook("bum");
	createHook("um");
	createHook("sp");
	createHook("rtg");
	createHook("rtc");
	var getPublicInstance = (i) => {
		if (!i || i.vapor) return null;
		if (isStatefulComponent(i)) return getComponentPublicInstance(i);
		return getPublicInstance(i.parent);
	};
	var publicPropertiesMap = /* @__PURE__ */ extend(/* @__PURE__ */ Object.create(null), {
		$: (i) => i,
		$el: (i) => i.vnode.el,
		$data: (i) => i.data,
		$props: (i) => shallowReadonly(i.props),
		$attrs: (i) => shallowReadonly(i.attrs),
		$slots: (i) => shallowReadonly(i.slots),
		$refs: (i) => shallowReadonly(i.refs),
		$parent: (i) => getPublicInstance(i.parent),
		$root: (i) => getPublicInstance(i.root),
		$host: (i) => i.ce,
		$emit: (i) => i.emit,
		$options: (i) => resolveMergedOptions(i),
		$forceUpdate: (i) => i.f || (i.f = () => {
			queueJob(i.update);
		}),
		$nextTick: (i) => i.n || (i.n = nextTick.bind(i.proxy)),
		$watch: (i) => instanceWatch.bind(i)
	});
	var isReservedPrefix = (key) => key === "_" || key === "$";
	var hasSetupBinding = (state, key) => state !== EMPTY_OBJ && !state.__isScriptSetup && hasOwn(state, key);
	var PublicInstanceProxyHandlers = {
		get({ _: instance }, key) {
			if (key === "__v_skip") return true;
			const { ctx, setupState, data, props, accessCache, type, appContext } = instance;
			if (key === "__isVue") return true;
			let normalizedProps;
			if (key[0] !== "$") {
				const n = accessCache[key];
				if (n !== void 0) switch (n) {
					case 1: return setupState[key];
					case 2: return data[key];
					case 4: return ctx[key];
					case 3: return props[key];
				}
				else if (hasSetupBinding(setupState, key)) {
					accessCache[key] = 1;
					return setupState[key];
				} else if (data !== EMPTY_OBJ && hasOwn(data, key)) {
					accessCache[key] = 2;
					return data[key];
				} else if ((normalizedProps = instance.propsOptions[0]) && hasOwn(normalizedProps, key)) {
					accessCache[key] = 3;
					return props[key];
				} else if (ctx !== EMPTY_OBJ && hasOwn(ctx, key)) {
					accessCache[key] = 4;
					return ctx[key];
				} else if (shouldCacheAccess) accessCache[key] = 0;
			}
			const publicGetter = publicPropertiesMap[key];
			let cssModule, globalProperties;
			if (publicGetter) {
				if (key === "$attrs") {
					track(instance.attrs, "get", "");
					markAttrsAccessed();
				} else if (key === "$slots") track(instance, "get", key);
				return publicGetter(instance);
			} else if ((cssModule = type.__cssModules) && (cssModule = cssModule[key])) return cssModule;
			else if (ctx !== EMPTY_OBJ && hasOwn(ctx, key)) {
				accessCache[key] = 4;
				return ctx[key];
			} else if (globalProperties = appContext.config.globalProperties, hasOwn(globalProperties, key)) return globalProperties[key];
			else if (currentRenderingInstance && (!isString(key) || key.indexOf("__v") !== 0)) {
				if (data !== EMPTY_OBJ && isReservedPrefix(key[0]) && hasOwn(data, key)) warn$1(`Property ${JSON.stringify(key)} must be accessed via $data because it starts with a reserved character ("$" or "_") and is not proxied on the render context.`);
				else if (instance === currentRenderingInstance) warn$1(`Property ${JSON.stringify(key)} was accessed during render but is not defined on instance.`);
			}
		},
		set({ _: instance }, key, value) {
			const { data, setupState, ctx } = instance;
			if (hasSetupBinding(setupState, key)) {
				setupState[key] = value;
				return true;
			} else if (setupState.__isScriptSetup && hasOwn(setupState, key)) {
				warn$1(`Cannot mutate <script setup> binding "${key}" from Options API.`);
				return false;
			} else if (data !== EMPTY_OBJ && hasOwn(data, key)) {
				data[key] = value;
				return true;
			} else if (hasOwn(instance.props, key)) {
				warn$1(`Attempting to mutate prop "${key}". Props are readonly.`);
				return false;
			}
			if (key[0] === "$" && key.slice(1) in instance) {
				warn$1(`Attempting to mutate public property "${key}". Properties starting with $ are reserved and readonly.`);
				return false;
			} else if (key in instance.appContext.config.globalProperties) Object.defineProperty(ctx, key, {
				enumerable: true,
				configurable: true,
				value
			});
			else ctx[key] = value;
			return true;
		},
		has({ _: { data, setupState, accessCache, ctx, appContext, propsOptions } }, key) {
			let normalizedProps;
			return !!accessCache[key] || data !== EMPTY_OBJ && hasOwn(data, key) || hasSetupBinding(setupState, key) || (normalizedProps = propsOptions[0]) && hasOwn(normalizedProps, key) || hasOwn(ctx, key) || hasOwn(publicPropertiesMap, key) || hasOwn(appContext.config.globalProperties, key);
		},
		defineProperty(target, key, descriptor) {
			if (descriptor.get != null) target._.accessCache[key] = 0;
			else if (hasOwn(descriptor, "value")) this.set(target, key, descriptor.value, null);
			return Reflect.defineProperty(target, key, descriptor);
		}
	};
	PublicInstanceProxyHandlers.ownKeys = (target) => {
		warn$1(`Avoid app logic that relies on enumerating keys on a component instance. The keys will be empty in production mode to avoid performance overhead.`);
		return Reflect.ownKeys(target);
	};
	function normalizePropsOrEmits(props) {
		return isArray(props) ? props.reduce((normalized, p) => (normalized[p] = null, normalized), {}) : props;
	}
	var shouldCacheAccess = true;
	function resolveMergedOptions(instance) {
		const base = instance.type;
		const { mixins, extends: extendsOptions } = base;
		const { mixins: globalMixins, optionsCache: cache, config: { optionMergeStrategies } } = instance.appContext;
		const cached = cache.get(base);
		let resolved;
		if (cached) resolved = cached;
		else if (!globalMixins.length && !mixins && !extendsOptions) resolved = base;
		else {
			resolved = {};
			if (globalMixins.length) globalMixins.forEach((m) => mergeOptions(resolved, m, optionMergeStrategies, true));
			mergeOptions(resolved, base, optionMergeStrategies);
		}
		if (isObject(base)) cache.set(base, resolved);
		return resolved;
	}
	function mergeOptions(to, from, strats, asMixin = false) {
		const { mixins, extends: extendsOptions } = from;
		if (extendsOptions) mergeOptions(to, extendsOptions, strats, true);
		if (mixins) mixins.forEach((m) => mergeOptions(to, m, strats, true));
		for (const key in from) if (asMixin && key === "expose") warn$1(`"expose" option is ignored when declared in mixins or extends. It should only be declared in the base component itself.`);
		else {
			const strat = internalOptionMergeStrats[key] || strats && strats[key];
			to[key] = strat ? strat(to[key], from[key]) : from[key];
		}
		return to;
	}
	var internalOptionMergeStrats = {
		data: mergeDataFn,
		props: mergeEmitsOrPropsOptions,
		emits: mergeEmitsOrPropsOptions,
		methods: mergeObjectOptions,
		computed: mergeObjectOptions,
		beforeCreate: mergeAsArray,
		created: mergeAsArray,
		beforeMount: mergeAsArray,
		mounted: mergeAsArray,
		beforeUpdate: mergeAsArray,
		updated: mergeAsArray,
		beforeDestroy: mergeAsArray,
		beforeUnmount: mergeAsArray,
		destroyed: mergeAsArray,
		unmounted: mergeAsArray,
		activated: mergeAsArray,
		deactivated: mergeAsArray,
		errorCaptured: mergeAsArray,
		serverPrefetch: mergeAsArray,
		components: mergeObjectOptions,
		directives: mergeObjectOptions,
		watch: mergeWatchOptions,
		provide: mergeDataFn,
		inject: mergeInject
	};
	function mergeDataFn(to, from) {
		if (!from) return to;
		if (!to) return from;
		return function mergedDataFn() {
			return extend(isFunction(to) ? to.call(this, this) : to, isFunction(from) ? from.call(this, this) : from);
		};
	}
	function mergeInject(to, from) {
		return mergeObjectOptions(normalizeInject(to), normalizeInject(from));
	}
	function normalizeInject(raw) {
		if (isArray(raw)) {
			const res = {};
			for (let i = 0; i < raw.length; i++) res[raw[i]] = raw[i];
			return res;
		}
		return raw;
	}
	function mergeAsArray(to, from) {
		return to ? [...new Set([].concat(to, from))] : from;
	}
	function mergeObjectOptions(to, from) {
		return to ? extend(/* @__PURE__ */ Object.create(null), to, from) : from;
	}
	function mergeEmitsOrPropsOptions(to, from) {
		if (to) {
			if (isArray(to) && isArray(from)) return [.../* @__PURE__ */ new Set([...to, ...from])];
			return extend(/* @__PURE__ */ Object.create(null), normalizePropsOrEmits(to), normalizePropsOrEmits(from != null ? from : {}));
		} else return from;
	}
	function mergeWatchOptions(to, from) {
		if (!to) return from;
		if (!from) return to;
		const merged = extend(/* @__PURE__ */ Object.create(null), to);
		for (const key in from) merged[key] = mergeAsArray(to[key], from[key]);
		return merged;
	}
	function createAppContext() {
		return {
			app: null,
			config: {
				isNativeTag: NO,
				performance: false,
				globalProperties: {},
				optionMergeStrategies: {},
				errorHandler: void 0,
				warnHandler: void 0,
				compilerOptions: {}
			},
			mixins: [],
			components: {},
			directives: {},
			provides: /* @__PURE__ */ Object.create(null),
			optionsCache: /* @__PURE__ */ new WeakMap(),
			propsCache: /* @__PURE__ */ new WeakMap(),
			emitsCache: /* @__PURE__ */ new WeakMap()
		};
	}
	var currentApp = null;
	function inject(key, defaultValue, treatDefaultAsFactory = false) {
		const instance = getCurrentGenericInstance();
		if (instance || currentApp) {
			let provides = currentApp ? currentApp._context.provides : instance ? instance.parent == null || instance.ce ? instance.appContext && instance.appContext.provides : instance.parent.provides : void 0;
			if (provides && key in provides) return provides[key];
			else if (arguments.length > 1) return treatDefaultAsFactory && isFunction(defaultValue) ? defaultValue.call(instance && instance.proxy) : defaultValue;
			else warn$1(`injection "${String(key)}" not found.`);
		} else warn$1(`inject() can only be used inside setup() or functional components.`);
	}
	var queuePostRenderEffect = queueEffectWithSuspense;
	var ssrContextKey = Symbol.for("v-scx");
	var useSSRContext = () => {
		{
			const ctx = inject(ssrContextKey);
			if (!ctx) warn$1(`Server rendering context not provided. Make sure to only call useSSRContext() conditionally in the server build.`);
			return ctx;
		}
	};
	var RenderWatcherEffect = class extends WatcherEffect {
		constructor(instance, source, cb, options, flush$1) {
			super(source, cb, options);
			this.flush = flush$1;
			const job = () => {
				if (this.dirty) this.run();
			};
			if (cb) {
				this.flags |= 128;
				job.flags |= 2;
			}
			if (instance) job.i = instance;
			this.job = job;
		}
		notify() {
			if (!(this.flags & 256)) {
				const flush$1 = this.flush;
				const job = this.job;
				if (flush$1 === "post") queuePostRenderEffect(job, void 0, job.i ? job.i.suspense : null);
				else if (flush$1 === "pre") queueJob(job, job.i ? job.i.uid : void 0, true);
				else job();
			}
		}
	};
	function doWatch(source, cb, options = EMPTY_OBJ) {
		const { immediate, deep, flush: flush$1 = "pre", once } = options;
		if (!cb) {
			if (immediate !== void 0) warn$1(`watch() "immediate" option is only respected when using the watch(source, callback, options?) signature.`);
			if (deep !== void 0) warn$1(`watch() "deep" option is only respected when using the watch(source, callback, options?) signature.`);
			if (once !== void 0) warn$1(`watch() "once" option is only respected when using the watch(source, callback, options?) signature.`);
		}
		const baseWatchOptions = extend({}, options);
		baseWatchOptions.onWarn = warn$1;
		const runsImmediately = cb && immediate || !cb && flush$1 !== "post";
		let ssrCleanup;
		if (isInSSRComponentSetup) {
			if (flush$1 === "sync") {
				const ctx = useSSRContext();
				ssrCleanup = ctx.__watcherHandles || (ctx.__watcherHandles = []);
			} else if (!runsImmediately) {
				const watchStopHandle = () => {};
				watchStopHandle.stop = NOOP;
				watchStopHandle.resume = NOOP;
				watchStopHandle.pause = NOOP;
				return watchStopHandle;
			}
		}
		const instance = currentInstance;
		baseWatchOptions.call = (fn, type, args) => callWithAsyncErrorHandling(fn, instance, type, args);
		const effect = new RenderWatcherEffect(instance, source, cb, baseWatchOptions, flush$1);
		if (cb) effect.run(true);
		else if (flush$1 === "post") queuePostRenderEffect(effect.job, void 0, instance && instance.suspense);
		else effect.run(true);
		const stop = effect.stop.bind(effect);
		stop.pause = effect.pause.bind(effect);
		stop.resume = effect.resume.bind(effect);
		stop.stop = stop;
		if (isInSSRComponentSetup) {
			if (ssrCleanup) ssrCleanup.push(stop);
			else if (runsImmediately) stop();
		}
		return stop;
	}
	function instanceWatch(source, value, options) {
		const publicThis = this.proxy;
		const getter = isString(source) ? source.includes(".") ? createPathGetter(publicThis, source) : () => publicThis[source] : source.bind(publicThis, publicThis);
		let cb;
		if (isFunction(value)) cb = value;
		else {
			cb = value.handler;
			options = value;
		}
		const prev = setCurrentInstance(this);
		const res = doWatch(getter, cb.bind(publicThis), options);
		setCurrentInstance(...prev);
		return res;
	}
	function createPathGetter(ctx, path) {
		const segments = path.split(".");
		return () => {
			let cur = ctx;
			for (let i = 0; i < segments.length && cur; i++) cur = cur[segments[i]];
			return cur;
		};
	}
	function markAttrsAccessed() {}
	function queueEffectWithSuspense(fn, id, suspense) {
		if (suspense && suspense.pendingBranch) if (isArray(fn)) suspense.effects.push(...fn);
		else suspense.effects.push(fn);
		else queuePostFlushCb(fn, id);
	}
	function isVNode(value) {
		return value ? value.__v_isVNode === true : false;
	}
	var currentInstance = null;
	var getCurrentGenericInstance = () => currentInstance || currentRenderingInstance;
	var isInSSRComponentSetup = false;
	var simpleSetCurrentInstance;
	{
		const g = getGlobalThis();
		const registerGlobalSetter = (key, setter) => {
			let setters;
			if (!(setters = g[key])) setters = g[key] = [];
			setters.push(setter);
			return (v) => {
				if (setters.length > 1) setters.forEach((set) => set(v));
				else setters[0](v);
			};
		};
		simpleSetCurrentInstance = registerGlobalSetter(`__VUE_INSTANCE_SETTERS__`, (v) => currentInstance = v);
		registerGlobalSetter(`__VUE_SSR_SETTERS__`, (v) => isInSSRComponentSetup = v);
	}
	var setCurrentInstance = (instance, scope = instance !== null ? instance.scope : void 0) => {
		try {
			return [currentInstance, setCurrentScope(scope)];
		} finally {
			simpleSetCurrentInstance(instance);
		}
	};
	createAppContext();
	function isStatefulComponent(instance) {
		return instance.vnode.shapeFlag & 4;
	}
	function getComponentPublicInstance(instance) {
		if (instance.exposed) return instance.exposeProxy || (instance.exposeProxy = new Proxy(proxyRefs(markRaw(instance.exposed)), {
			get(target, key) {
				if (key in target) return target[key];
				else if (key in publicPropertiesMap) return publicPropertiesMap[key](instance);
			},
			has(target, key) {
				return key in target || key in publicPropertiesMap;
			}
		}));
		else return instance.proxy;
	}
	var classifyRE = /(?:^|[-_])(\w)/g;
	var classify = (str) => str.replace(classifyRE, (c) => c.toUpperCase()).replace(/[-_]/g, "");
	function getComponentName(Component, includeInferred = true) {
		return isFunction(Component) ? Component.displayName || Component.name : Component.name || includeInferred && Component.__name;
	}
	function formatComponentName(instance, Component, isRoot = false) {
		let name = getComponentName(Component);
		if (!name && Component.__file) {
			const match = Component.__file.match(/([^/\\]+)\.\w+$/);
			if (match) name = match[1];
		}
		if (!name && instance && instance.parent) {
			const inferFromRegistry = (registry) => {
				for (const key in registry) if (registry[key] === Component) return key;
			};
			name = inferFromRegistry(instance.components || instance.parent.type.components) || inferFromRegistry(instance.appContext.components);
		}
		return name ? classify(name) : isRoot ? `App` : `Anonymous`;
	}
	function isClassComponent(value) {
		return isFunction(value) && "__vccOpts" in value;
	}
	function initCustomFormatter() {
		if (typeof window === "undefined") return;
		const vueStyle = { style: "color:#3ba776" };
		const numberStyle = { style: "color:#1677ff" };
		const stringStyle = { style: "color:#f5222d" };
		const keywordStyle = { style: "color:#eb2f96" };
		const formatter = {
			__vue_custom_formatter: true,
			header(obj) {
				if (!isObject(obj)) return null;
				if (obj.__isVue) return [
					"div",
					vueStyle,
					`VueInstance`
				];
				else if (isRef(obj)) {
					const prevSub = setActiveSub();
					const value = obj.value;
					setActiveSub(prevSub);
					return [
						"div",
						{},
						[
							"span",
							vueStyle,
							genRefFlag(obj)
						],
						"<",
						formatValue(value),
						`>`
					];
				} else if (isReactive(obj)) return [
					"div",
					{},
					[
						"span",
						vueStyle,
						isShallow(obj) ? "ShallowReactive" : "Reactive"
					],
					"<",
					formatValue(obj),
					`>${isReadonly(obj) ? ` (readonly)` : ``}`
				];
				else if (isReadonly(obj)) return [
					"div",
					{},
					[
						"span",
						vueStyle,
						isShallow(obj) ? "ShallowReadonly" : "Readonly"
					],
					"<",
					formatValue(obj),
					">"
				];
				return null;
			},
			hasBody(obj) {
				return obj && obj.__isVue;
			},
			body(obj) {
				if (obj && obj.__isVue) return [
					"div",
					{},
					...formatInstance(obj.$)
				];
			}
		};
		function formatInstance(instance) {
			const blocks = [];
			if (instance.type.props && instance.props) blocks.push(createInstanceBlock("props", toRaw(instance.props)));
			if (instance.setupState !== EMPTY_OBJ) blocks.push(createInstanceBlock("setup", instance.setupState));
			if (instance.data !== EMPTY_OBJ) blocks.push(createInstanceBlock("data", toRaw(instance.data)));
			const computed$1 = extractKeys(instance, "computed");
			if (computed$1) blocks.push(createInstanceBlock("computed", computed$1));
			const injected = extractKeys(instance, "inject");
			if (injected) blocks.push(createInstanceBlock("injected", injected));
			blocks.push([
				"div",
				{},
				[
					"span",
					{ style: keywordStyle.style + ";opacity:0.66" },
					"$ (internal): "
				],
				["object", { object: instance }]
			]);
			return blocks;
		}
		function createInstanceBlock(type, target) {
			target = extend({}, target);
			if (!Object.keys(target).length) return ["span", {}];
			return [
				"div",
				{ style: "line-height:1.25em;margin-bottom:0.6em" },
				[
					"div",
					{ style: "color:#476582" },
					type
				],
				[
					"div",
					{ style: "padding-left:1.25em" },
					...Object.keys(target).map((key) => {
						return [
							"div",
							{},
							[
								"span",
								keywordStyle,
								key + ": "
							],
							formatValue(target[key], false)
						];
					})
				]
			];
		}
		function formatValue(v, asRaw = true) {
			if (typeof v === "number") return [
				"span",
				numberStyle,
				v
			];
			else if (typeof v === "string") return [
				"span",
				stringStyle,
				JSON.stringify(v)
			];
			else if (typeof v === "boolean") return [
				"span",
				keywordStyle,
				v
			];
			else if (isObject(v)) return ["object", { object: asRaw ? toRaw(v) : v }];
			else return [
				"span",
				stringStyle,
				String(v)
			];
		}
		function extractKeys(instance, type) {
			const Comp = instance.type;
			if (isFunction(Comp)) return;
			const extracted = {};
			for (const key in instance.ctx) if (isKeyOfType(Comp, key, type)) extracted[key] = instance.ctx[key];
			return extracted;
		}
		function isKeyOfType(Comp, key, type) {
			const opts = Comp[type];
			if (isArray(opts) && opts.includes(key) || isObject(opts) && key in opts) return true;
			if (Comp.extends && isKeyOfType(Comp.extends, key, type)) return true;
			if (Comp.mixins && Comp.mixins.some((m) => isKeyOfType(m, key, type))) return true;
		}
		function genRefFlag(v) {
			if (isShallow(v)) return `ShallowRef`;
			if (v.effect) return `ComputedRef`;
			return `Ref`;
		}
		if (window.devtoolsFormatters) window.devtoolsFormatters.push(formatter);
		else window.devtoolsFormatters = [formatter];
	}
	function initDev() {
		initCustomFormatter();
	}
	initDev();
	var CompositeAsyncFiber = class {
		constructor(option = {}) {
			_defineProperty(this, "commands", []);
			_defineProperty(this, "channel", void 0);
			_defineProperty(this, "inRun", void 0);
			this.option = option;
			if (this.option.tick === "MessageChannel") {
				this.channel = new MessageChannel();
				this.channel.port2.onmessage = () => this.runner();
			}
		}
		add(arg) {
			this.commands.push(arg);
			if (this.option.immediate !== false) this.execute();
		}
		execute() {
			this.runner();
		}
		clear() {
			this.commands = [];
			this.inRun = false;
		}
		async runner() {
			if (this.inRun) return;
			const task = this.commands[this.option.order || "shift"]();
			if (this.option.type === "first") this.commands = [];
			if (!task) return;
			this.inRun = true;
			try {
				await task();
			} catch {}
			this.inRun = false;
			if (this.commands.length === 0) return;
			if (this.option.tick === "requestAnimationFrame") requestAnimationFrame(() => this.runner());
			else if (this.option.tick === "MessageChannel") this.channel.port1.postMessage("");
			else this.runner();
		}
		get nextTick() {
			return this.commands.length !== 0;
		}
	};
	function _checkPrivateRedeclaration(e, t) {
		if (t.has(e)) throw new TypeError("Cannot initialize the same private elements twice on an object");
	}
	function _classPrivateMethodInitSpec(e, a) {
		_checkPrivateRedeclaration(e, a), a.add(e);
	}
	function _classPrivateFieldInitSpec(e, t, a) {
		_checkPrivateRedeclaration(e, t), t.set(e, a);
	}
	function _assertClassBrand(e, t, n) {
		if ("function" == typeof e ? e === t : e.has(t)) return arguments.length < 3 ? t : n;
		throw new TypeError("Private element is not present on this object");
	}
	function _classPrivateFieldSet2(s, a, r) {
		return s.set(_assertClassBrand(s, a), r), r;
	}
	function _classPrivateFieldGet2(s, a) {
		return s.get(_assertClassBrand(s, a));
	}
	var _D5XREvent;
	var _eventMap = /* @__PURE__ */ new WeakMap();
	var _dom = /* @__PURE__ */ new WeakMap();
	var _isMouseDown = /* @__PURE__ */ new WeakMap();
	var _isTouchActive = /* @__PURE__ */ new WeakMap();
	var _valueMeasure = /* @__PURE__ */ new WeakMap();
	var _moveX = /* @__PURE__ */ new WeakMap();
	var _moveY = /* @__PURE__ */ new WeakMap();
	var _lastTouchX = /* @__PURE__ */ new WeakMap();
	var _lastTouchY = /* @__PURE__ */ new WeakMap();
	var _keysPressed = /* @__PURE__ */ new WeakMap();
	var _keyboardActive = /* @__PURE__ */ new WeakMap();
	var _animationFrameId = /* @__PURE__ */ new WeakMap();
	var _keyboardSpeed = /* @__PURE__ */ new WeakMap();
	var _timer = /* @__PURE__ */ new WeakMap();
	var _resetListenerMap = /* @__PURE__ */ new WeakMap();
	var _D5XREvent_brand = /* @__PURE__ */ new WeakSet();
	var D5XREvent = class {
		constructor(dom = document.body, valueMeasure = 50) {
			_classPrivateMethodInitSpec(this, _D5XREvent_brand);
			_classPrivateFieldInitSpec(this, _eventMap, void 0);
			_classPrivateFieldInitSpec(this, _dom, void 0);
			_classPrivateFieldInitSpec(this, _isMouseDown, false);
			_classPrivateFieldInitSpec(this, _isTouchActive, false);
			_classPrivateFieldInitSpec(this, _valueMeasure, void 0);
			_classPrivateFieldInitSpec(this, _moveX, 0);
			_classPrivateFieldInitSpec(this, _moveY, 0);
			_classPrivateFieldInitSpec(this, _lastTouchX, void 0);
			_classPrivateFieldInitSpec(this, _lastTouchY, void 0);
			_classPrivateFieldInitSpec(this, _keysPressed, /* @__PURE__ */ new Set());
			_classPrivateFieldInitSpec(this, _keyboardActive, false);
			_classPrivateFieldInitSpec(this, _animationFrameId, void 0);
			_classPrivateFieldInitSpec(this, _keyboardSpeed, .04);
			_classPrivateFieldInitSpec(this, _timer, void 0);
			_classPrivateFieldInitSpec(this, _resetListenerMap, []);
			_classPrivateFieldSet2(_eventMap, this, /* @__PURE__ */ new Map());
			_classPrivateFieldSet2(_dom, this, dom);
			_classPrivateFieldSet2(_valueMeasure, this, valueMeasure);
			_classPrivateFieldSet2(_isMouseDown, this, false);
			_classPrivateFieldSet2(_isTouchActive, this, false);
		}
		on(event, callback) {
			_classPrivateFieldGet2(_eventMap, this).set(event, callback);
		}
		emit(event, ...args) {
			const callback = _classPrivateFieldGet2(_eventMap, this).get(event);
			callback === null || callback === void 0 || callback(...args);
		}
		init() {
			if (!_classPrivateFieldGet2(_dom, this)) throw new Error("DOM element not found");
			_assertClassBrand(_D5XREvent_brand, this, _setupEventListeners).call(this);
		}
		destroy() {
			_assertClassBrand(_D5XREvent_brand, this, _stopKeyboardLoop).call(this);
			_classPrivateFieldGet2(_resetListenerMap, this).forEach((callback) => callback());
		}
	};
	_D5XREvent = D5XREvent;
	function _setupEventListeners() {
		_assertClassBrand(_D5XREvent_brand, this, _listenPointerEvents).call(this);
		_assertClassBrand(_D5XREvent_brand, this, _listenMove).call(this);
		_assertClassBrand(_D5XREvent_brand, this, _listenKeyboardEvents).call(this);
	}
	function _listenKeyboardEvents() {
		const keyDownCallback = (e) => {
			if ([
				"KeyW",
				"KeyA",
				"KeyS",
				"KeyD"
			].includes(e.code)) {
				_classPrivateFieldGet2(_keysPressed, this).add(e.code);
				if (!_classPrivateFieldGet2(_keyboardActive, this)) {
					if (_classPrivateFieldGet2(_timer, this)) clearTimeout(_classPrivateFieldGet2(_timer, this));
					_classPrivateFieldSet2(_timer, this, setTimeout(() => {
						_classPrivateFieldSet2(_keyboardActive, this, true);
						_assertClassBrand(_D5XREvent_brand, this, _startKeyboardLoop).call(this);
					}, 100));
				}
			}
		};
		window.addEventListener("keydown", keyDownCallback);
		_classPrivateFieldGet2(_resetListenerMap, this).push(() => {
			window.removeEventListener("keydown", keyDownCallback);
		});
		_classPrivateFieldGet2(_resetListenerMap, this).push(() => {
			window.removeEventListener("keyup", keyUpCallback);
		});
		const keyUpCallback = (e) => {
			if (_classPrivateFieldGet2(_keysPressed, this).has(e.code)) {
				_classPrivateFieldGet2(_keysPressed, this).delete(e.code);
				if (_classPrivateFieldGet2(_keysPressed, this).size === 0) {
					if (_classPrivateFieldGet2(_timer, this)) {
						clearTimeout(_classPrivateFieldGet2(_timer, this));
						_classPrivateFieldSet2(_timer, this, void 0);
						_assertClassBrand(_D5XREvent_brand, this, _triggerImmediateKeyEvent).call(this, e.code);
					}
					if (_classPrivateFieldGet2(_keyboardActive, this)) {
						_classPrivateFieldSet2(_keyboardActive, this, false);
						_assertClassBrand(_D5XREvent_brand, this, _stopKeyboardLoop).call(this);
					}
					_classPrivateFieldSet2(_moveX, this, 0);
					_classPrivateFieldSet2(_moveY, this, 0);
				}
			}
		};
		window.addEventListener("keyup", keyUpCallback);
	}
	function _triggerImmediateKeyEvent(code) {
		let eventType;
		let delta = _classPrivateFieldGet2(_valueMeasure, this);
		switch (code) {
			case "KeyA":
				eventType = _D5XREvent.ON_MOVE_X;
				delta = -delta;
				break;
			case "KeyD":
				eventType = _D5XREvent.ON_MOVE_X;
				break;
			case "KeyW":
				eventType = _D5XREvent.ON_MOVE_Y;
				delta = -delta;
				break;
			case "KeyS":
				eventType = _D5XREvent.ON_MOVE_Y;
				break;
			default: break;
		}
		if (eventType !== void 0) this.emit(eventType, delta);
	}
	function _startKeyboardLoop() {
		if (_classPrivateFieldGet2(_animationFrameId, this)) return;
		const processKeyboard = () => {
			if (!_classPrivateFieldGet2(_keyboardActive, this)) return;
			let deltaX = 0;
			let deltaY = 0;
			const speed = _classPrivateFieldGet2(_valueMeasure, this) * _classPrivateFieldGet2(_keyboardSpeed, this);
			if (_classPrivateFieldGet2(_keysPressed, this).has("KeyA")) deltaX -= speed;
			if (_classPrivateFieldGet2(_keysPressed, this).has("KeyD")) deltaX += speed;
			if (_classPrivateFieldGet2(_keysPressed, this).has("KeyW")) deltaY -= speed;
			if (_classPrivateFieldGet2(_keysPressed, this).has("KeyS")) deltaY += speed;
			_assertClassBrand(_D5XREvent_brand, this, _updatePosition).call(this, deltaX, deltaY);
			_classPrivateFieldSet2(_animationFrameId, this, requestAnimationFrame(processKeyboard));
		};
		_classPrivateFieldSet2(_animationFrameId, this, requestAnimationFrame(processKeyboard));
	}
	function _stopKeyboardLoop() {
		if (_classPrivateFieldGet2(_animationFrameId, this)) {
			cancelAnimationFrame(_classPrivateFieldGet2(_animationFrameId, this));
			_classPrivateFieldSet2(_animationFrameId, this, void 0);
		}
		_classPrivateFieldGet2(_keysPressed, this).clear();
		_classPrivateFieldGet2(_dom, this).removeEventListener("keydown", _assertClassBrand(_D5XREvent_brand, this, _listenKeyboardEvents));
		_classPrivateFieldGet2(_dom, this).removeEventListener("keyup", _assertClassBrand(_D5XREvent_brand, this, _listenKeyboardEvents));
	}
	function _listenPointerEvents() {
		const mouseDownCallback = () => {
			_classPrivateFieldSet2(_isMouseDown, this, true);
			const globalMouseUp = () => {
				_classPrivateFieldSet2(_isMouseDown, this, false);
				_assertClassBrand(_D5XREvent_brand, this, _resetMoveState).call(this);
				document.removeEventListener("mouseup", globalMouseUp);
			};
			document.addEventListener("mouseup", globalMouseUp, { once: true });
		};
		_classPrivateFieldGet2(_dom, this).addEventListener("mousedown", mouseDownCallback);
		_classPrivateFieldGet2(_resetListenerMap, this).push(() => {
			_classPrivateFieldGet2(_dom, this).removeEventListener("mousedown", mouseDownCallback);
		});
		_classPrivateFieldGet2(_resetListenerMap, this).push(() => {
			_classPrivateFieldGet2(_dom, this).removeEventListener("mouseup", mouseUpCallback);
		});
		const mouseUpCallback = () => {
			_classPrivateFieldSet2(_isMouseDown, this, false);
			_assertClassBrand(_D5XREvent_brand, this, _resetMoveState).call(this);
		};
		_classPrivateFieldGet2(_dom, this).addEventListener("mouseup", mouseUpCallback);
		const touchStartCallback = (e) => {
			if (e.touches.length === 0) return;
			const touch = e.touches[0];
			if (!touch) return;
			_classPrivateFieldSet2(_isTouchActive, this, true);
			_classPrivateFieldSet2(_lastTouchX, this, touch.clientX);
			_classPrivateFieldSet2(_lastTouchY, this, touch.clientY);
		};
		_classPrivateFieldGet2(_dom, this).addEventListener("touchstart", touchStartCallback);
		_classPrivateFieldGet2(_resetListenerMap, this).push(() => {
			_classPrivateFieldGet2(_dom, this).removeEventListener("touchstart", touchStartCallback);
		});
		const touchCancelCallback = () => {
			_classPrivateFieldSet2(_isTouchActive, this, false);
			_assertClassBrand(_D5XREvent_brand, this, _resetMoveState).call(this);
		};
		_classPrivateFieldGet2(_dom, this).addEventListener("touchcancel", touchCancelCallback);
		_classPrivateFieldGet2(_resetListenerMap, this).push(() => {
			_classPrivateFieldGet2(_dom, this).removeEventListener("touchcancel", touchCancelCallback);
		});
		const touchEndCallback = () => {
			_classPrivateFieldSet2(_isTouchActive, this, false);
			_assertClassBrand(_D5XREvent_brand, this, _resetMoveState).call(this);
		};
		_classPrivateFieldGet2(_dom, this).addEventListener("touchend", touchEndCallback);
		_classPrivateFieldGet2(_resetListenerMap, this).push(() => {
			_classPrivateFieldGet2(_dom, this).removeEventListener("touchend", touchEndCallback);
		});
	}
	function _resetMoveState() {
		_classPrivateFieldSet2(_moveX, this, 0);
		_classPrivateFieldSet2(_moveY, this, 0);
		_classPrivateFieldSet2(_lastTouchX, this, void 0);
		_classPrivateFieldSet2(_lastTouchY, this, void 0);
	}
	function _listenMove() {
		const mouseMoveCallback = (e) => {
			if (!_classPrivateFieldGet2(_isMouseDown, this)) return;
			_assertClassBrand(_D5XREvent_brand, this, _updatePosition).call(this, e.movementX, e.movementY);
		};
		_classPrivateFieldGet2(_dom, this).addEventListener("mousemove", mouseMoveCallback);
		_classPrivateFieldGet2(_resetListenerMap, this).push(() => {
			_classPrivateFieldGet2(_dom, this).removeEventListener("mousemove", mouseMoveCallback);
		});
		const touchMoveCallback = (e) => {
			if (!_classPrivateFieldGet2(_isTouchActive, this) || !_classPrivateFieldGet2(_lastTouchX, this) || !_classPrivateFieldGet2(_lastTouchY, this)) return;
			e.preventDefault();
			const touch = e.touches[0];
			if (!touch) return;
			const deltaX = touch.clientX - _classPrivateFieldGet2(_lastTouchX, this);
			const deltaY = touch.clientY - _classPrivateFieldGet2(_lastTouchY, this);
			_classPrivateFieldSet2(_lastTouchX, this, touch.clientX);
			_classPrivateFieldSet2(_lastTouchY, this, touch.clientY);
			_assertClassBrand(_D5XREvent_brand, this, _updatePosition).call(this, deltaX, deltaY);
		};
		_classPrivateFieldGet2(_dom, this).addEventListener("touchmove", touchMoveCallback);
		_classPrivateFieldGet2(_resetListenerMap, this).push(() => {
			_classPrivateFieldGet2(_dom, this).removeEventListener("touchmove", touchMoveCallback);
		});
	}
	function _updatePosition(deltaX, deltaY) {
		if (Math.abs(deltaX) < 1 && Math.abs(deltaY) < 1) return;
		if (Math.abs(deltaX) > Math.abs(deltaY)) {
			_classPrivateFieldSet2(_moveX, this, _classPrivateFieldGet2(_moveX, this) + deltaX);
			_classPrivateFieldSet2(_moveX, this, _assertClassBrand(_D5XREvent_brand, this, _handleAxisMovement).call(this, _classPrivateFieldGet2(_moveX, this), _D5XREvent.ON_MOVE_X));
			_classPrivateFieldSet2(_moveY, this, 0);
		} else {
			_classPrivateFieldSet2(_moveY, this, _classPrivateFieldGet2(_moveY, this) + deltaY);
			_classPrivateFieldSet2(_moveY, this, _assertClassBrand(_D5XREvent_brand, this, _handleAxisMovement).call(this, _classPrivateFieldGet2(_moveY, this), _D5XREvent.ON_MOVE_Y));
			_classPrivateFieldSet2(_moveX, this, 0);
		}
	}
	function _handleAxisMovement(value, eventType) {
		if (Math.abs(value) >= _classPrivateFieldGet2(_valueMeasure, this)) {
			const delta = Math.sign(value) * _classPrivateFieldGet2(_valueMeasure, this);
			this.emit(eventType, delta);
			return value - delta;
		}
		return value;
	}
	_defineProperty(D5XREvent, "ON_INIT", "onInit");
	_defineProperty(D5XREvent, "ON_LOAD", "onLoad");
	_defineProperty(D5XREvent, "ON_ERROR", "onError");
	_defineProperty(D5XREvent, "ON_COMPLETE", "onComplete");
	_defineProperty(D5XREvent, "ON_MOVE_X", "onMoveX");
	_defineProperty(D5XREvent, "ON_MOVE_Y", "onMoveY");
	var _containerId = /* @__PURE__ */ new WeakMap();
	var _resourceFolder = /* @__PURE__ */ new WeakMap();
	var _d5xrEvent = /* @__PURE__ */ new WeakMap();
	var _resourceFolderParts = /* @__PURE__ */ new WeakMap();
	var _config = /* @__PURE__ */ new WeakMap();
	var _longitudes = /* @__PURE__ */ new WeakMap();
	var _latitudes = /* @__PURE__ */ new WeakMap();
	var _currentLonIndex = /* @__PURE__ */ new WeakMap();
	var _currentLatIndex = /* @__PURE__ */ new WeakMap();
	var _image = /* @__PURE__ */ new WeakMap();
	var _coordMap = /* @__PURE__ */ new WeakMap();
	var _moveFiber = /* @__PURE__ */ new WeakMap();
	var _currentTemplateId = /* @__PURE__ */ new WeakMap();
	var _D5XR_brand = /* @__PURE__ */ new WeakSet();
	var D5XR = class {
		constructor(containerId, resourceFolder, config) {
			_classPrivateMethodInitSpec(this, _D5XR_brand);
			_classPrivateFieldInitSpec(this, _containerId, void 0);
			_classPrivateFieldInitSpec(this, _resourceFolder, void 0);
			_classPrivateFieldInitSpec(this, _d5xrEvent, void 0);
			_classPrivateFieldInitSpec(this, _resourceFolderParts, void 0);
			_classPrivateFieldInitSpec(this, _config, void 0);
			_classPrivateFieldInitSpec(this, _longitudes, []);
			_classPrivateFieldInitSpec(this, _latitudes, []);
			_classPrivateFieldInitSpec(this, _currentLonIndex, 0);
			_classPrivateFieldInitSpec(this, _currentLatIndex, 0);
			_classPrivateFieldInitSpec(this, _image, void 0);
			_classPrivateFieldInitSpec(this, _coordMap, void 0);
			_classPrivateFieldInitSpec(this, _moveFiber, void 0);
			_classPrivateFieldInitSpec(this, _currentTemplateId, void 0);
			_classPrivateFieldSet2(_containerId, this, containerId);
			if (Array.isArray(resourceFolder)) {
				_classPrivateFieldSet2(_resourceFolderParts, this, resourceFolder);
				_classPrivateFieldSet2(_resourceFolder, this, resourceFolder[0] + config.currentTemplateId + resourceFolder[1]);
			} else _classPrivateFieldSet2(_resourceFolder, this, resourceFolder);
			_classPrivateFieldSet2(_config, this, config);
			_classPrivateFieldSet2(_currentTemplateId, this, config.currentTemplateId);
			_classPrivateFieldGet2(_config, this).currentData = config.data.find((d) => d.id === _classPrivateFieldGet2(_currentTemplateId, this));
			_classPrivateFieldSet2(_coordMap, this, /* @__PURE__ */ new Map());
			_classPrivateFieldSet2(_moveFiber, this, new CompositeAsyncFiber());
			this.init();
		}
		changeTemplate(templateId) {
			var _classPrivateFieldGet2$1;
			_classPrivateFieldSet2(_currentTemplateId, this, templateId);
			_classPrivateFieldSet2(_resourceFolder, this, _classPrivateFieldGet2(_resourceFolderParts, this)[0] + templateId + _classPrivateFieldGet2(_resourceFolderParts, this)[1]);
			_classPrivateFieldGet2(_config, this).currentData = _classPrivateFieldGet2(_config, this).data.find((d) => d.id === _classPrivateFieldGet2(_currentTemplateId, this));
			_classPrivateFieldGet2(_config, this).currentLongitude = _classPrivateFieldGet2(_config, this).currentData.points[0].lon;
			_classPrivateFieldGet2(_config, this).currentLatitude = _classPrivateFieldGet2(_config, this).currentData.points[0].lat;
			_classPrivateFieldGet2(_config, this).currentTemplateId = _classPrivateFieldGet2(_currentTemplateId, this);
			_classPrivateFieldSet2(_coordMap, this, /* @__PURE__ */ new Map());
			(_classPrivateFieldGet2$1 = _classPrivateFieldGet2(_d5xrEvent, this)) === null || _classPrivateFieldGet2$1 === void 0 || _classPrivateFieldGet2$1.destroy();
			this.init();
		}
		init() {
			var _classPrivateFieldGet3;
			document.body.style.cssText = `overflow: hidden; margin: 0; padding: 0;`;
			const container = document.querySelector(`#${_classPrivateFieldGet2(_containerId, this)}`);
			if (!container) throw new Error("Container not found");
			container.style.cssText = `width: 100vw; height: 100vh; max-width: 100%; overflow: hidden;`;
			const turntable = document.createElement("div");
			turntable.id = "turntable";
			turntable.style.cssText = "position: absolute; top: 0; left: 0; right: 0; bottom: 0; overflow: hidden; user-select: none; transform: translateZ(0);";
			container.append(turntable);
			const image = document.createElement("img");
			_assertClassBrand(_D5XR_brand, this, _buildImageData).call(this);
			image.style.cssText = `top: 0px; left: 0px; position: absolute; object-fit: cover; user-select: none; width: 100%; height: 100vh; transform: scale(1); -webkit-user-drag:none; image-rendering: -webkit-optimize-contrast; image-rendering: crisp-edges; will-change: transform;`;
			_classPrivateFieldSet2(_image, this, image);
			turntable.append(image);
			_classPrivateFieldGet2(_image, this).src = `${_classPrivateFieldGet2(_resourceFolder, this)}/${(_classPrivateFieldGet3 = _classPrivateFieldGet2(_coordMap, this).get(`${_classPrivateFieldGet2(_config, this).currentLongitude},${_classPrivateFieldGet2(_config, this).currentLatitude}`)) === null || _classPrivateFieldGet3 === void 0 ? void 0 : _classPrivateFieldGet3.img}`;
			_assertClassBrand(_D5XR_brand, this, _subscribeEvent).call(this, turntable);
			try {
				_assertClassBrand(_D5XR_brand, this, _preloadImages).call(this);
			} catch (error) {
				console.error("预加载失败:", error);
			}
		}
	};
	function _buildImageData() {
		if (!document.querySelector(`#${_classPrivateFieldGet2(_containerId, this)}`)) throw new Error("Image container not found");
		_classPrivateFieldSet2(_longitudes, this, [...new Set(_classPrivateFieldGet2(_config, this).currentData.points.map((d) => d.lon))].sort((a, b) => a - b));
		_classPrivateFieldSet2(_latitudes, this, [...new Set(_classPrivateFieldGet2(_config, this).currentData.points.map((d) => d.lat))].sort((a, b) => a - b));
		_classPrivateFieldSet2(_currentLonIndex, this, _classPrivateFieldGet2(_longitudes, this).indexOf(_classPrivateFieldGet2(_config, this).currentLongitude));
		_classPrivateFieldSet2(_currentLatIndex, this, _classPrivateFieldGet2(_latitudes, this).indexOf(_classPrivateFieldGet2(_config, this).currentLatitude));
		_classPrivateFieldSet2(_coordMap, this, /* @__PURE__ */ new Map());
		_classPrivateFieldGet2(_config, this).currentData.points.forEach((item) => {
			const key = `${item.lon},${item.lat}`;
			_classPrivateFieldGet2(_coordMap, this).set(key, item);
		});
	}
	async function _preloadImages() {
		const urls = _classPrivateFieldGet2(_config, this).currentData.points.map((item) => `${_classPrivateFieldGet2(_resourceFolder, this)}/${item.img}`);
		const loadBatch = async (startIndex) => {
			if (startIndex >= urls.length) return;
			const batchPromises = [];
			for (let i = 0; i < 5 && startIndex + i < urls.length; i++) {
				const url = urls[startIndex + i];
				batchPromises.push(new Promise((resolve, reject) => {
					const img = new Image();
					img.src = url || "";
					img.onload = resolve;
					img.onerror = reject;
				}));
			}
			await Promise.all(batchPromises);
			await loadBatch(startIndex + batchPromises.length);
		};
		await loadBatch(0);
	}
	function _subscribeEvent(turntable) {
		const d5xrEvent = new D5XREvent(turntable);
		_classPrivateFieldSet2(_d5xrEvent, this, d5xrEvent);
		d5xrEvent.init();
		d5xrEvent.on(D5XREvent.ON_MOVE_X, (deltaX) => {
			const step = deltaX > 0 ? 1 : -1;
			_classPrivateFieldGet2(_moveFiber, this).add(() => _assertClassBrand(_D5XR_brand, this, _loadNextImage).call(this, "x", step));
		});
		d5xrEvent.on(D5XREvent.ON_MOVE_Y, (deltaY) => {
			const step = deltaY > 0 ? 1 : -1;
			_classPrivateFieldGet2(_moveFiber, this).add(() => _assertClassBrand(_D5XR_brand, this, _loadNextImage).call(this, "y", step));
		});
	}
	function _lookupImage(direction, delta, currentLon, currentLat) {
		let nearestPoints = Array.from(_classPrivateFieldGet2(_coordMap, this).values()).sort((a, b) => {
			return Math.sqrt(Math.pow(a.lon - currentLon, 2) + Math.pow(a.lat - currentLat, 2)) - Math.sqrt(Math.pow(b.lon - currentLon, 2) + Math.pow(b.lat - currentLat, 2));
		});
		let directionVector = [0, 0];
		if (direction === "x") if (delta > 0) directionVector = [-1, 0];
		else directionVector = [1, 0];
		else if (direction === "y") if (delta > 0) directionVector = [0, 1];
		else directionVector = [0, -1];
		let targetPoint;
		let compareValue = 9999;
		for (let index = 1; index < 15 && index < nearestPoints.length; index++) {
			let point = nearestPoints[index];
			let diffVector = [point.lon - currentLon, point.lat - currentLat];
			if (diffVector[0] * directionVector[0] + diffVector[1] * directionVector[1] > 0) {
				if (directionVector[0] === 0) {
					if (compareValue > Math.abs(diffVector[0])) {
						compareValue = Math.abs(diffVector[0]);
						targetPoint = point;
					}
				} else if (directionVector[1] === 0) {
					if (compareValue > Math.abs(diffVector[1])) {
						compareValue = Math.abs(diffVector[1]);
						targetPoint = point;
					}
				}
			}
		}
		if (!targetPoint) {
			console.error("No target point found in the specified direction.");
			return;
		}
		_classPrivateFieldSet2(_currentLonIndex, this, _classPrivateFieldGet2(_longitudes, this).indexOf(targetPoint.lon));
		_classPrivateFieldSet2(_currentLatIndex, this, _classPrivateFieldGet2(_latitudes, this).indexOf(targetPoint.lat));
		return targetPoint;
	}
	function _loadNextImage(direction, delta) {
		let currentLon = _classPrivateFieldGet2(_longitudes, this)[_classPrivateFieldGet2(_currentLonIndex, this)] || 0;
		let currentLat = _classPrivateFieldGet2(_latitudes, this)[_classPrivateFieldGet2(_currentLatIndex, this)] || 0;
		let target = _assertClassBrand(_D5XR_brand, this, _lookupImage).call(this, direction, delta, currentLon, currentLat);
		if (!target) {
			if (direction === "x") if (delta > 0) currentLon += 2 * Math.PI;
			else currentLon -= 2 * Math.PI;
			else if (direction === "y") if (delta > 0) {
				currentLat -= Math.PI;
				currentLon = currentLon + Math.PI * (currentLon > 0 ? -1 : 1);
			} else {
				currentLat += Math.PI;
				currentLon = currentLon + Math.PI * (currentLon > 0 ? -1 : 1);
			}
			target = _assertClassBrand(_D5XR_brand, this, _lookupImage).call(this, direction, delta, currentLon, currentLat);
		}
		const src = `${_classPrivateFieldGet2(_resourceFolder, this)}/${target.img}`;
		_classPrivateFieldGet2(_image, this).onerror = () => console.error("Failed to load image:", src);
		_classPrivateFieldGet2(_image, this).src = src;
	}
	return D5XR;
})();
