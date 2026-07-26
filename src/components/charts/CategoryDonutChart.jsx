import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'

export default function CategoryDonutChart({ data = [], total = 0 }) {
  if (data.length === 0) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
        Nenhum gasto para este mês
      </div>
    )
  }

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val || 0)
  }

  // Tooltip customizado para estilização premium
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      const percent = total > 0 ? ((data.value / total) * 100).toFixed(1) : 0
      return (
        <div className="custom-tooltip" style={{ backgroundColor: 'var(--bg-dark)', border: '1px solid var(--glass-border)', padding: '10px', borderRadius: '8px' }}>
          <p style={{ margin: 0, fontWeight: 600 }}>{data.icon} {data.name}</p>
          <p style={{ margin: 0, color: 'var(--primary)', fontWeight: 700 }}>{formatCurrency(data.value)}</p>
          <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>{percent}% do total</p>
        </div>
      )
    }
    return null
  }

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <div style={{ position: 'relative', height: 200 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={4}
              dataKey="value"
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color || 'var(--primary)'} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        {/* Total no centro do Donut */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center',
          pointerEvents: 'none'
        }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500, textTransform: 'uppercase' }}>Total</div>
          <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>{formatCurrency(total)}</div>
        </div>
      </div>

      {/* Legenda Customizada */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px 14px', marginTop: '16px', maxHeight: '80px', overflowY: 'auto' }}>
        {data.map((entry, index) => (
          <div key={`legend-${index}`} style={{ display: 'flex', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <span style={{ marginRight: '4px' }}>{entry.icon}</span>
            <span style={{ fontWeight: 500, marginRight: '4px' }}>{entry.name}:</span>
            <span style={{ color: '#fff', fontWeight: 600 }}>{formatCurrency(entry.value)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
