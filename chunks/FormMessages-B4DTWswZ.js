// packages/components/form/FormMessages.ts
var e = {
	validation: {
		title: "Periksa Kembali",
		type: "error",
		icon: "icon error",
		invalidField: "{label} belum diisi / tidak valid.",
		field: "\"{label}\" — {fallback}",
		form: "Pastikan seluruh isian wajib telah diisi dengan benar."
	},
	cascade: {
		title: "Selangkah Lagi",
		type: "warning",
		icon: "notification icon",
		gate: "Lengkapi isian sebelumnya untuk membuka langkah berikutnya.",
		branch: "Pilihan ini tidak tersedia untuk cabang yang sedang aktif."
	},
	multistep: {
		title: "Langkah Belum Lengkap",
		type: "warning",
		icon: "notification icon",
		incomplete: "Lengkapi langkah {stepIndex} sebelum melanjutkan.",
		lastStep: "Ini langkah terakhir — gunakan tombol kirim."
	},
	calculation: {
		title: "Perhitungan Gagal",
		type: "warning",
		icon: "notification icon",
		failed: "Perhitungan {formula} tidak dapat dijalankan."
	},
	submit: {
		titles: {
			success: "Operasi Sukses!",
			error: "Terjadi Kendala"
		},
		types: {
			success: "success",
			error: "error"
		},
		icons: {
			success: "checkmark circle icon",
			error: "icon error"
		},
		durations: {
			success: 4e3,
			error: 6e3
		},
		success: "Data Anda telah diproses.",
		error: "Data Anda gagal diproses. Silakan coba lagi."
	}
};
function t(e, t) {
	if (!e || typeof e != "object") return;
	let n = e[t];
	return typeof n == "string" || typeof n == "function" ? n : void 0;
}
function n(e, t) {
	let n = {
		...t.params,
		label: t.field?.label,
		name: t.field?.name,
		id: t.field?.id,
		type: t.field?.type,
		formId: t.formId,
		code: t.code,
		slot: t.slot,
		category: t.category,
		fallback: t.fallback
	};
	return e.replace(/\{(\w+)\}/g, (e, t) => {
		let r = n[t];
		return r == null ? "" : String(r);
	});
}
function r(e, t) {
	return typeof e == "function" ? e(t) : typeof e == "string" ? n(e, t) : t.fallback;
}
function i(n, i) {
	let a = n?.[i.category], o = e[i.category];
	return r(a?.codes?.[i.code] ?? t(a, i.slot) ?? t(o, i.slot), i) || i.fallback;
}
function a(t, n) {
	let i = t?.[n.category] ?? {}, a = e[n.category], o = i.titles?.[n.slot] ?? i.title ?? a.titles?.[n.slot] ?? a.title, s = i.types?.[n.slot] ?? i.type ?? a.types?.[n.slot] ?? a.type, c = i.icons?.[n.slot] ?? i.icon ?? a.icons?.[n.slot] ?? a.icon, l = i.durations?.[n.slot] ?? i.duration ?? a.durations?.[n.slot] ?? a.duration;
	return {
		title: r(o, n),
		type: typeof s == "string" ? s : "",
		icon: typeof c == "string" ? c : "",
		duration: typeof l == "number" ? l : void 0
	};
}
function o(e) {
	return {
		...e,
		params: e.params ?? {}
	};
}
export { a, r as i, i as n, o as r, e as t };
