import React, { useMemo, useState } from "react";
import { produtos as listaProdutos } from "./data/produtos";

const iniciarProdutos = () =>
  listaProdutos.map((item) => ({
    ...item,
    precoSM: "",
    precoConcorrente: "",
    observacao: "",
    pesquisado: false
  }));

const cardStyle = {
  background: "#fff",
  border: "1px solid #e2e8f0",
  borderRadius: 18,
  padding: 14,
  boxShadow: "0 1px 3px rgba(0,0,0,0.06)"
};

const inputStyle = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: 12,
  border: "1px solid #cbd5e1",
  outline: "none"
};

const buttonStyle = {
  background: "#0f172a",
  color: "#fff",
  border: "none",
  borderRadius: 12,
  padding: "12px 16px",
  cursor: "pointer",
  fontWeight: 700
};

export default function App() {
  const [funcionaria, setFuncionaria] = useState("");
  const [concorrente, setConcorrente] = useState("Adonai");
  const [lojaVisitada, setLojaVisitada] = useState("");
  const [dataPesquisa, setDataPesquisa] = useState(new Date().toISOString().slice(0, 10));
  const [busca, setBusca] = useState("");
  const [secao, setSecao] = useState("TODAS");
  const [produtos, setProdutos] = useState(iniciarProdutos());

  const secoes = useMemo(() => ["TODAS", ...new Set(produtos.map((p) => p.secao))], [produtos]);

  const filtrados = useMemo(() => {
    return produtos.filter((p) => {
      const porTexto = `${p.cod} ${p.secao} ${p.categoria} ${p.produto}`.toLowerCase().includes(busca.toLowerCase());
      const porSecao = secao === "TODAS" ? true : p.secao === secao;
      return porTexto && porSecao;
    });
  }, [produtos, busca, secao]);

  const atualizarProduto = (cod, campo, valor) => {
    setProdutos((prev) =>
      prev.map((p) => (p.cod === cod ? { ...p, [campo]: valor } : p))
    );
  };

  const total = produtos.length;
  const pesquisados = produtos.filter((p) => p.pesquisado).length;
  const pendentes = total - pesquisados;

  const exportarCSV = () => {
    const cabecalho = [
      "Data",
      "Funcionária",
      "Concorrente",
      "Loja Visitada",
      "Código",
      "Seção",
      "Categoria",
      "Produto",
      "Preço SM",
      "Preço Concorrente",
      "Observação",
      "Pesquisado"
    ];

    const linhas = produtos.map((p) => [
      dataPesquisa,
      funcionaria,
      concorrente,
      lojaVisitada,
      p.cod,
      p.secao,
      p.categoria,
      p.produto,
      p.precoSM,
      p.precoConcorrente,
      p.observacao,
      p.pesquisado ? "Sim" : "Não"
    ]);

    const csv = [cabecalho, ...linhas]
      .map((linha) => linha.map((c) => `\"${String(c ?? "").replace(/"/g, '""')}\"`).join(";"))
      .join("\n");

    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `pesquisa-concorrencia-${dataPesquisa}.csv`;
    link.click();
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", padding: 16 }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gap: 16 }}>
        <div style={{ ...cardStyle, background: "#0f172a", color: "#fff" }}>
          <h1 style={{ margin: 0, fontSize: 28 }}>App Concorrência</h1>
          <p style={{ marginTop: 8, opacity: 0.85 }}>Pesquisa de preços pronta para celular e Vercel</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12 }}>
          <div style={cardStyle}><div style={{ color: "#64748b", fontSize: 13 }}>Total Itens</div><div style={{ fontSize: 28, fontWeight: 700 }}>{total}</div></div>
          <div style={cardStyle}><div style={{ color: "#64748b", fontSize: 13 }}>Pesquisados</div><div style={{ fontSize: 28, fontWeight: 700 }}>{pesquisados}</div></div>
          <div style={cardStyle}><div style={{ color: "#64748b", fontSize: 13 }}>Pendentes</div><div style={{ fontSize: 28, fontWeight: 700 }}>{pendentes}</div></div>
        </div>

        <div style={{ ...cardStyle, display: "grid", gap: 10 }}>
          <div style={{ fontWeight: 700 }}>Dados da Pesquisa</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
            <input style={inputStyle} placeholder="Nome da funcionária" value={funcionaria} onChange={(e) => setFuncionaria(e.target.value)} />
            <input style={inputStyle} placeholder="Nome do concorrente" value={concorrente} onChange={(e) => setConcorrente(e.target.value)} />
            <input style={inputStyle} placeholder="Loja visitada" value={lojaVisitada} onChange={(e) => setLojaVisitada(e.target.value)} />
            <input style={inputStyle} type="date" value={dataPesquisa} onChange={(e) => setDataPesquisa(e.target.value)} />
          </div>
        </div>

        <div style={{ ...cardStyle, display: "grid", gap: 10 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 180px 170px", gap: 10 }}>
            <input style={inputStyle} placeholder="Buscar produto ou código" value={busca} onChange={(e) => setBusca(e.target.value)} />
            <select style={inputStyle} value={secao} onChange={(e) => setSecao(e.target.value)}>
              {secoes.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <button style={buttonStyle} onClick={exportarCSV}>Exportar CSV</button>
          </div>
        </div>

        <div style={{ display: "grid", gap: 12 }}>
          {filtrados.map((p) => (
            <div key={p.cod} style={cardStyle}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 18 }}>{p.produto}</div>
                  <div style={{ color: "#475569", fontSize: 14 }}>Código: {p.cod} | Seção: {p.secao} | Categoria: {p.categoria}</div>
                </div>
                <label style={{ fontSize: 14, fontWeight: 700 }}>
                  <input
                    type="checkbox"
                    checked={p.pesquisado}
                    onChange={(e) => atualizarProduto(p.cod, "pesquisado", e.target.checked)}
                  />{" "}
                  Item pesquisado
                </label>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 10, marginTop: 12 }}>
                <input
                  style={inputStyle}
                  placeholder="Preço SM"
                  value={p.precoSM}
                  onChange={(e) => atualizarProduto(p.cod, "precoSM", e.target.value)}
                />
                <input
                  style={inputStyle}
                  placeholder="Preço Concorrente"
                  value={p.precoConcorrente}
                  onChange={(e) => atualizarProduto(p.cod, "precoConcorrente", e.target.value)}
                />
                <input
                  style={inputStyle}
                  placeholder="Observação"
                  value={p.observacao}
                  onChange={(e) => atualizarProduto(p.cod, "observacao", e.target.value)}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
