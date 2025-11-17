document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('simulation-form');
    const resultTableBody = document.querySelector('#result-table tbody');
    const chartCanvas = document.getElementById('simulation-chart');

    let simulationChart = null;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        runSimulation();
    });

    function runSimulation() {
        // フォームから値を取得
        const initialInvestment = parseFloat(document.getElementById('initial-investment').value) * 10000;
        const monthlyInvestment = parseFloat(document.getElementById('monthly-investment').value) * 10000;
        const annualReturn = parseFloat(document.getElementById('annual-return').value) / 100;
        const investmentPeriod = parseInt(document.getElementById('investment-period').value);

        // 入力値の検証
        if (isNaN(initialInvestment) || isNaN(monthlyInvestment) || isNaN(annualReturn) || isNaN(investmentPeriod)) {
            alert('有効な数値を入力してください。');
            return;
        }

        const monthlyReturn = annualReturn / 12;
        const totalMonths = investmentPeriod * 12;

        let totalAssets = initialInvestment;
        let totalPrincipal = initialInvestment;
        
        const yearlyData = [];
        const labels = [];
        const principalData = [];
        const totalAssetsData = [];

        for (let month = 1; month <= totalMonths; month++) {
            totalAssets += monthlyInvestment;
            totalPrincipal += monthlyInvestment;
            totalAssets *= (1 + monthlyReturn);

            if (month % 12 === 0) {
                const year = month / 12;
                const profit = totalAssets - totalPrincipal;
                yearlyData.push({
                    year: year,
                    principal: totalPrincipal,
                    profit: profit,
                    finalAssets: totalAssets
                });
                labels.push(`${year}年目`);
                principalData.push(totalPrincipal);
                totalAssetsData.push(totalAssets);
            }
        }
        
        // 最終年が12の倍数でない場合も追加
        if (totalMonths % 12 !== 0) {
            const year = investmentPeriod;
            const profit = totalAssets - totalPrincipal;
            yearlyData.push({
                year: year,
                principal: totalPrincipal,
                profit: profit,
                finalAssets: totalAssets
            });
            labels.push(`${year}年目`);
            principalData.push(totalPrincipal);
            totalAssetsData.push(totalAssets);
        }


        updateTable(yearlyData);
        updateChart(labels, principalData, totalAssetsData);
    }

    function updateTable(yearlyData) {
        resultTableBody.innerHTML = ''; // テーブルをクリア

        yearlyData.forEach(data => {
            const row = `
                <tr>
                    <td>${data.year}年</td>
                    <td>${Math.round(data.principal / 10000).toLocaleString()}万円</td>
                    <td>${Math.round(data.profit / 10000).toLocaleString()}万円</td>
                    <td>${Math.round(data.finalAssets / 10000).toLocaleString()}万円</td>
                </tr>
            `;
            resultTableBody.innerHTML += row;
        });
    }

    function updateChart(labels, principalData, totalAssetsData) {
        if (simulationChart) {
            simulationChart.destroy();
        }

        const ctx = chartCanvas.getContext('2d');
        simulationChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: '投資元本',
                        data: principalData.map(d => d / 10000),
                        borderColor: 'rgba(54, 162, 235, 1)',
                        backgroundColor: 'rgba(54, 162, 235, 0.2)',
                        fill: true,
                        tension: 0.1
                    },
                    {
                        label: '最終資産額',
                        data: totalAssetsData.map(d => d / 10000),
                        borderColor: 'rgba(255, 99, 132, 1)',
                        backgroundColor: 'rgba(255, 99, 132, 0.2)',
                        fill: true,
                        tension: 0.1
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return value + '万円';
                            }
                        }
                    }
                },
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                let label = context.dataset.label || '';
                                if (label) {
                                    label += ': ';
                                }
                                if (context.parsed.y !== null) {
                                    label += context.parsed.y.toLocaleString() + '万円';
                                }
                                return label;
                            }
                        }
                    }
                }
            }
        });
    }
    
    // 初期表示
    runSimulation();
});
