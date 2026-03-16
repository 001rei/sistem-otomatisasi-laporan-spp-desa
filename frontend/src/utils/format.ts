
export const formatCurrency = (num: number): string => {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
    }).format(num)
}

export const formatDate = (dateStr: string): string => {
    if (!dateStr) return "-"
    const bulan = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"]
    const date = new Date(dateStr)
    if (isNaN(date.getTime())) return dateStr
    return `${date.getDate()} ${bulan[date.getMonth()]} ${date.getFullYear()}`
}

export const terbilang = (num: number): string => {
    const satuan = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"]

    if (num < 12) return satuan[num]
    if (num < 20) return satuan[num - 10] + " belas"
    if (num < 100) return satuan[Math.floor(num / 10)] + " puluh" + (num % 10 ? " " + satuan[num % 10] : "")
    if (num < 200) return "seratus" + (num % 100 ? " " + terbilang(num % 100) : "")
    if (num < 1000) return satuan[Math.floor(num / 100)] + " ratus" + (num % 100 ? " " + terbilang(num % 100) : "")
    if (num < 2000) return "seribu" + (num % 1000 ? " " + terbilang(num % 1000) : "")
    if (num < 1000000) return terbilang(Math.floor(num / 1000)) + " ribu" + (num % 1000 ? " " + terbilang(num % 1000) : "")
    if (num < 1000000000) return terbilang(Math.floor(num / 1000000)) + " juta" + (num % 1000000 ? " " + terbilang(num % 1000000) : "")
    if (num < 1000000000000) return terbilang(Math.floor(num / 1000000000)) + " miliar" + (num % 1000000000 ? " " + terbilang(num % 1000000000) : "")
    return terbilang(Math.floor(num / 1000000000000)) + " triliun" + (num % 1000000000000 ? " " + terbilang(num % 1000000000000) : "")
}
