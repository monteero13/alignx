import os
import datetime

class HTMLReportGenerator:
    """Generador de reportes visuales en HTML para AlignX."""

    @staticmethod
    def generate(source_name, target_name, weights, results, output_path="reports/alignment_report.html"):
        os.makedirs(os.path.dirname(output_path), exist_ok=True)
        
        now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        
        # Generar filas de la tabla de resultados
        table_rows = ""
        for r in results:
            score_pct = r['score'] * 100
            status_class = "high" if score_pct >= 90 else "medium" if score_pct >= 70 else "low"
            
            table_rows += f"""
            <tr class="align-row">
                <td>
                    <div class="entity-name">{r['src_label']}</div>
                    <div class="entity-uri">{r['src_uri']}</div>
                </td>
                <td style="text-align: center;"><span class="connector">→</span></td>
                <td>
                    <div class="entity-name">{r['tgt_label']}</div>
                    <div class="entity-uri">{r['tgt_uri']}</div>
                </td>
                <td class="score-box">
                    <span class="confidence-pct {status_class}">{score_pct:.1f}%</span>
                    <div class="progress-bar">
                        <div class="progress-fill {status_class}" style="width: {score_pct}%"></div>
                    </div>
                </td>
            </tr>
            """

        # Generar badges de pesos
        weight_badges = ""
        for m_type, val in weights.items():
            label = m_type.replace("Mapper", "").replace("mapper", "").capitalize()
            weight_badges += f"""
            <div class="weight-badge">
                {label}: <span>{val*100:.0f}%</span>
            </div>
            """

        html_content = f"""
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AlignX | Professional Alignment Report</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <style>
        :root {{
            --bg-color: #f8fafc;
            --card-bg: #ffffff;
            --border-color: #e2e8f0;
            --accent-color: #059669; /* Emerald 600 */
            --text-primary: #0f172a; /* Slate 900 */
            --text-secondary: #64748b; /* Slate 500 */
            --high-conf: #059669;
            --med-conf: #d97706;
            --low-conf: #dc2626;
        }}

        body {{
            background-color: var(--bg-color);
            color: var(--text-primary);
            font-family: 'Inter', system-ui, -apple-system, sans-serif;
            margin: 0;
            padding: 60px 20px;
            line-height: 1.5;
        }}

        .container {{
            max-width: 900px;
            margin: 0 auto;
        }}

        header {{
            margin-bottom: 48px;
            text-align: center;
        }}

        .logo-mark {{
            width: 44px;
            height: 44px;
            background: var(--accent-color);
            border-radius: 10px;
            margin: 0 auto 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: 800;
            font-size: 20px;
            box-shadow: 0 4px 6px -1px rgb(5 150 105 / 0.2);
        }}

        h1 {{
            font-size: 1.875rem;
            font-weight: 800;
            letter-spacing: -0.025em;
            margin: 0;
            color: #1e293b;
        }}

        .meta-info {{
            color: var(--text-secondary);
            font-size: 0.875rem;
            margin-top: 8px;
            font-weight: 500;
        }}

        /* Summary Section */
        .summary-grid {{
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
            gap: 24px;
            margin-bottom: 48px;
        }}

        .card {{
            background: var(--card-bg);
            border: 1px solid var(--border-color);
            border-radius: 12px;
            padding: 24px;
            box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1);
        }}

        .card h3 {{
            margin-top: 0;
            font-size: 0.7rem;
            text-transform: uppercase;
            letter-spacing: 0.1em;
            color: var(--text-secondary);
            margin-bottom: 16px;
            font-weight: 700;
        }}

        .weights-container {{
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
        }}

        .weight-badge {{
            background: #f1f5f9;
            border: 1px solid var(--border-color);
            padding: 4px 10px;
            border-radius: 6px;
            font-size: 0.75rem;
            font-weight: 600;
            color: #475569;
        }}

        .weight-badge span {{
            color: var(--accent-color);
            margin-left: 4px;
        }}

        /* Results Table */
        .results-container {{
            background: var(--card-bg);
            border: 1px solid var(--border-color);
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1);
        }}

        table {{
            width: 100%;
            border-collapse: collapse;
            font-size: 0.875rem;
        }}

        th {{
            text-align: left;
            padding: 12px 24px;
            background: #f8fafc;
            border-bottom: 1px solid var(--border-color);
            color: var(--text-secondary);
            font-weight: 600;
            text-transform: uppercase;
            font-size: 0.7rem;
            letter-spacing: 0.05em;
        }}

        td {{
            padding: 20px 24px;
            border-bottom: 1px solid var(--border-color);
            vertical-align: middle;
        }}

        .align-row:last-child td {{
            border-bottom: none;
        }}

        .entity-name {{
            font-weight: 600;
            color: #1e293b;
        }}

        .entity-uri {{
            font-size: 0.7rem;
            color: var(--text-secondary);
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            margin-top: 4px;
            word-break: break-all;
        }}

        .connector {{
            color: #94a3b8;
            font-size: 1.25rem;
            font-weight: 300;
        }}

        .score-box {{
            text-align: right;
            white-space: nowrap;
        }}

        .confidence-pct {{
            font-weight: 700;
            font-family: ui-monospace, monospace;
        }}

        .confidence-pct.high {{ color: var(--high-conf); }}
        .confidence-pct.medium {{ color: var(--med-conf); }}
        .confidence-pct.low {{ color: var(--low-conf); }}

        .progress-bar {{
            width: 60px;
            height: 4px;
            background: #f1f5f9;
            border-radius: 2px;
            display: inline-block;
            margin-left: 12px;
            overflow: hidden;
            vertical-align: middle;
        }}

        .progress-fill {{
            height: 100%;
            transition: width 0.5s ease-out;
        }}

        .progress-fill.high {{ background: var(--high-conf); }}
        .progress-fill.medium {{ background: var(--med-conf); }}
        .progress-fill.low {{ background: var(--low-conf); }}

        footer {{
            margin-top: 80px;
            padding-top: 32px;
            border-top: 1px solid var(--border-color);
            text-align: center;
            color: var(--text-secondary);
            font-size: 0.75rem;
            font-weight: 500;
        }}
    </style>
</head>
<body>
    <div class="container">
        <header>
            <div class="logo-mark">AX</div>
            <h1>AlignX Alignment Report</h1>
            <div class="meta-info">Data Integration Intelligence | Generated: {now}</div>
        </header>

        <div class="summary-grid">
            <div class="card">
                <h3>Ontologies Under Analysis</h3>
                <p style="margin: 0; font-size: 0.875rem;"><strong>Source:</strong> {source_name}</p>
                <p style="margin: 8px 0 0; font-size: 0.875rem;"><strong>Target:</strong> {target_name}</p>
            </div>
            <div class="card">
                <h3>Algorithm Weights (MetaAnalyzer)</h3>
                <div class="weights-container">
                    {weight_badges}
                </div>
            </div>
        </div>

        <div class="results-container">
            <table>
                <thead>
                    <tr>
                        <th>Source Entity</th>
                        <th style="width: 40px;"></th>
                        <th>Target Entity</th>
                        <th style="text-align: right;">Match Confidence</th>
                    </tr>
                </thead>
                <tbody>
                    {table_rows}
                </tbody>
            </table>
        </div>

        <footer>
            Built with <strong>AlignX Engine</strong> &copy; 2026 | Professional Research Tools
        </footer>
    </div>
</body>
</html>
        """
        
        with open(output_path, "w", encoding="utf-8") as f:
            f.write(html_content)
        
        return os.path.abspath(output_path)
