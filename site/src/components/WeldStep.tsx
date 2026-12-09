/**
 * Linha de solda estática: um traço dourado que desce com dois cantos de 90°, como os «caminhos» do
 * símbolo da marca. Só CSS (globals.css, .weld-step), sem JavaScript e sem animação: serve de divisão
 * de seção. `split` é a posição da descida, contada da esquerda (qualquer valor CSS).
 */
export default function WeldStep({ split }: { split?: string }) {
  return (
    <div
      aria-hidden="true"
      className="weld-step"
      style={split ? ({ "--split": split } as React.CSSProperties) : undefined}
    >
      <span className="a" />
      <span className="b" />
      <span className="c" />
      <span className="d" />
      <span className="e" />
    </div>
  );
}
