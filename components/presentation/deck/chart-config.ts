import type { ChartData, ChartOptions } from "chart.js";

export type ChartPreset = {
  type: "line" | "bar";
  data: ChartData;
  options: ChartOptions;
};

function baseOptions(): ChartOptions {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          color: "#385883",
          boxWidth: 14,
          boxHeight: 14,
          padding: 14,
        },
      },
      tooltip: {
        backgroundColor: "rgba(15, 35, 68, 0.92)",
        titleColor: "#f8fafc",
        bodyColor: "#e2e8f0",
      },
    },
    scales: {
      x: {
        ticks: { color: "#5b779e", font: { size: 11 } },
        grid: { color: "rgba(162, 183, 214, 0.3)" },
      },
      y: {
        ticks: { color: "#5b779e", font: { size: 11 } },
        grid: { color: "rgba(162, 183, 214, 0.3)" },
      },
    },
  };
}

export function getChartPreset(kind: string): ChartPreset {
  if (kind === "value") {
    return {
      type: "bar",
      data: {
        labels: ["Síntesis", "Comparar docs", "Entrenamiento", "Exposiciones"],
        datasets: [
          {
            label: "Valor percibido (0-10)",
            data: [8.9, 8.4, 7.9, 8.6],
            backgroundColor: "#0f9f74",
            borderRadius: 8,
          },
        ],
      },
      options: {
        ...baseOptions(),
        plugins: {
          ...baseOptions().plugins,
          legend: { display: false },
        },
        scales: {
          ...baseOptions().scales,
          y: { ...baseOptions().scales?.y, min: 0, max: 10 },
        },
      },
    };
  }

  if (kind === "maturity") {
    return {
      type: "bar",
      data: {
        labels: ["Prompt básico", "Prompt estructurado", "Prompt arquitectónico"],
        datasets: [
          {
            type: "bar",
            label: "Calidad de salida",
            data: [46, 73, 90],
            backgroundColor: "#d17a09",
            borderRadius: 8,
            yAxisID: "y",
          },
          {
            type: "line",
            label: "Retrabajo",
            data: [79, 43, 19],
            borderColor: "#cd3b3b",
            backgroundColor: "rgba(205, 59, 59, 0.16)",
            tension: 0.35,
            yAxisID: "y",
          },
        ],
      },
      options: {
        ...baseOptions(),
        scales: {
          ...baseOptions().scales,
          y: { ...baseOptions().scales?.y, min: 0, max: 100 },
        },
      },
    };
  }

  return {
    type: "line",
    data: {
      labels: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"],
      datasets: [
        {
          label: "Entrenamiento (error)",
          data: [0.9, 0.72, 0.55, 0.4, 0.3, 0.22, 0.15, 0.1, 0.06, 0.03],
          borderColor: "#2f6cd7",
          backgroundColor: "rgba(47, 108, 215, 0.15)",
          tension: 0.35,
          fill: true,
        },
        {
          label: "Validación (error real)",
          data: [0.95, 0.78, 0.6, 0.47, 0.38, 0.36, 0.4, 0.5, 0.63, 0.8],
          borderColor: "#d17a09",
          borderDash: [8, 6],
          tension: 0.35,
          fill: false,
        },
      ],
    },
    options: {
      ...baseOptions(),
      scales: {
        ...baseOptions().scales,
        y: {
          ...baseOptions().scales?.y,
          min: 0,
          max: 1,
          title: { display: true, text: "Error", color: "#4b678e" },
        },
        x: {
          ...baseOptions().scales?.x,
          title: { display: true, text: "Épocas", color: "#4b678e" },
        },
      },
    },
  };
}
