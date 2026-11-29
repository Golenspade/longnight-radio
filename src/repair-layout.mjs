export const corners = ['左上', '右上', '左下', '右下'];
export const wireColors = ['#efa451', '#83c8ed', '#bedb79'];

export function repairLayout(part, stage, module) {
  if (!part) return [];
  if (part.kind === 'screw') {
    return corners.map((value, i) => ({
      id: 'bolt-' + i, type: 'bolt', value,
      x: i % 2 ? .182 : -.182, y: i < 2 ? .104 : -.114,
    }));
  }
  if (part.kind === 'choice') {
    return part.steps.map((_, i) => ({
      id: 'switch-' + i, type: 'switch', value: part.steps[(i + stage + module + 1) % part.steps.length],
      x: -.164, y: .112 - i * .101,
    }));
  }
  const wires = part.steps.map(line => line.split(' → '));
  const leads = wires.map(([value], i) => ({
    id: 'lead-' + i, type: 'lead', value, wire: i, x: -.194, y: .118 - i * .105,
  }));
  const ports = [...wires.map(([, port]) => port).reverse(), 'TEST'].map((value, i) => ({
    id: 'port-' + i, type: 'port', value, wire: wires.findIndex(([, port]) => port === value), x: .187, y: .120 - i * .081,
  }));
  return leads.concat(ports);
}
