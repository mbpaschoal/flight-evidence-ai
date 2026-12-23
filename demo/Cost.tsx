import { useId } from "react";

export type Inputs = {
  volume: string;
  adoption: string;
  minutes: string;
  initial: string;
  monthly: string;
};

const assumptions = {
  months: 12,
  currency: "BRL",
  hourlyRateBrl: 90,
  positiveConversion: 0.5,
  negativeConversion: 1,
  manualMinutesPerCase: 24,
  manualReference: "Mean of four paired synthetic rehearsal scripts",
  hypothetical: true,
  assumesSourceAvailable: true,
} as const;

const scenarios = [
  { pt: "Conservador", en: "Conservative", adoption: "25", minutes: "-2" },
  { pt: "Base", en: "Base", adoption: "50", minutes: "4" },
  { pt: "Otimista", en: "Optimistic", adoption: "75", minutes: "8" },
] as const;

export function defaults(insurer: boolean): Inputs {
  const { adoption, minutes } = scenarios[1];
  return insurer
    ? { volume: "400", adoption, minutes, initial: "7200", monthly: "450" }
    : { volume: "40", adoption, minutes, initial: "3150", monthly: "225" };
}

const fields = [
  { key: "volume", pt: "Casos elegíveis por mês", en: "Eligible cases per month", min: 0, max: 10000 },
  { key: "adoption", pt: "Adesão (%)", en: "Adoption (%)", min: 0, max: 100 },
  { key: "minutes", pt: "Minutos líquidos por caso", en: "Net minutes per case", min: -120, max: 24 },
  { key: "initial", pt: "Implantação (R$)", en: "Setup (BRL)", min: 0, max: 1000000 },
  { key: "monthly", pt: "Recorrente por mês (R$)", en: "Monthly running cost (BRL)", min: 0, max: 1000000 },
] as const;

type Field = (typeof fields)[number];

// Parse to hundredths so the arithmetic compares costs and benefits at the same scale.
function parse(raw: string, { key, min, max }: Field) {
  const pattern = key === "volume" ? /^\d{1,5}$/ : /^-?\d{1,7}(?:[,.]\d{1,2})?$/;
  if (!pattern.test(raw)) return null;
  const [whole, fraction = ""] = raw.split(/[,.]/);
  const magnitude = Number(whole) * 100;
  const hundredths = Number(fraction.padEnd(2, "0"));
  const scaled = magnitude + (raw.startsWith("-") ? -hundredths : hundredths);
  return scaled >= min * 100 && scaled <= max * 100 ? scaled : null;
}

function evaluate(inputs: Inputs) {
  const [volume, adoption, minutes, initial, monthly] = fields.map(field => parse(inputs[field.key], field));
  if (volume === null || adoption === null || minutes === null || initial === null || monthly === null) return null;

  const eligible = (volume / 100) * assumptions.months;
  const assisted = eligible * adoption / 10000;
  const minuteNumerator = eligible * adoption * minutes;
  const hourDenominator = 1000000 * 60;
  const hours = minuteNumerator / hourDenominator;
  const capacityNumerator = minuteNumerator * assumptions.hourlyRateBrl;
  const capacity = capacityNumerator / hourDenominator;
  const conversion = capacityNumerator > 0 ? assumptions.positiveConversion : assumptions.negativeConversion;
  const benefitNumerator = capacityNumerator * (2 * conversion);
  const denominator = hourDenominator * 2;
  const benefit = benefitNumerator / denominator;
  const totalCents = initial + monthly * assumptions.months;
  const total = totalCents / 100;
  const net = (benefitNumerator - totalCents * (denominator / 100)) / denominator;
  const monthlyMargin = (benefitNumerator - monthly * assumptions.months * (denominator / 100)) / denominator / assumptions.months;
  return {
    eligible,
    assisted,
    hours,
    capacity,
    benefit,
    total,
    net,
    roi: total > 0 ? net / total : null,
    paybackMonths: monthlyMargin > 0 ? (initial / 100) / monthlyMargin : null,
    inputs: {
      volumePerMonth: volume / 100,
      adoptionPercent: adoption / 100,
      netMinutesPerCase: minutes / 100,
      initialBrl: initial / 100,
      monthlyBrl: monthly / 100,
    },
  };
}

export function calculate(inputs: Inputs, insurer = true) {
  const result = evaluate(inputs);
  if (!result) return null;
  return { ...result, assumptions, baseline: evaluate(defaults(insurer)) };
}

type CostProps = {
  en: boolean;
  insurer?: boolean;
  inputs: Inputs;
  change: (inputs: Inputs) => void;
};

export function Cost({ en, insurer = true, inputs, change }: CostProps) {
  const id = useId();
  const result = calculate(inputs, insurer);
  const baseline = evaluate(defaults(insurer));
  const locale = en ? "en-US" : "pt-BR";
  const number = new Intl.NumberFormat(locale, {maximumFractionDigits: 2});
  const percent = new Intl.NumberFormat(locale, {style: "percent", maximumFractionDigits: 2});
  const brl = new Intl.NumberFormat(locale, {style: "currency", currency: assumptions.currency, currencyDisplay: en ? "code" : "symbol"});
  const months = en ? "months" : "meses";
  const unavailable = en ? "Unavailable" : "Indisponível";

  const rows: { title: string; get: (value: NonNullable<ReturnType<typeof evaluate>>) => string; strong?: boolean }[] = [
    { title: en ? "Eligible cases per month" : "Casos elegíveis por mês", get: r => number.format(r.inputs.volumePerMonth) },
    { title: en ? "Adoption" : "Adesão", get: r => percent.format(r.inputs.adoptionPercent / 100) },
    { title: en ? "Net min per case" : "Min líquidos por caso", get: r => number.format(r.inputs.netMinutesPerCase) },
    { title: en ? "Setup" : "Implantação", get: r => brl.format(r.inputs.initialBrl) },
    { title: en ? "Running cost per month" : "Recorrente por mês", get: r => brl.format(r.inputs.monthlyBrl) },
    { title: en ? "Assisted / eligible cases" : "Casos assistidos / elegíveis", get: r => `${number.format(r.assisted)} / ${number.format(r.eligible)}` },
    { title: en ? "Net hours" : "Horas líquidas", get: r => `${number.format(r.hours)} h` },
    { title: en ? "Capacity value" : "Valor da capacidade", get: r => brl.format(r.capacity) },
    { title: en ? "Realizable benefit" : "Benefício realizável", get: r => brl.format(r.benefit) },
    { title: en ? "Total cost" : "Custo total", get: r => brl.format(r.total) },
    { title: en ? "Net value" : "Saldo líquido", get: r => brl.format(r.net), strong: true },
    { title: "ROI", get: r => r.roi === null ? (en ? "Undefined at zero cost" : "Indefinido com custo zero") : percent.format(r.roi) },
    { title: en ? "Break-even" : "Equilíbrio", get: r => r.paybackMonths === null
      ? (en ? "No positive monthly margin" : "Sem margem mensal positiva")
      : `${number.format(r.paybackMonths)} ${months}` },
  ];

  return <section className="cost" aria-labelledby={`${id}-heading`}>
    <header className="cost-heading">
      <h2 id={`${id}-heading`}>{en ? "Costs and return" : "Custos e retorno"}</h2>
      <p>{en ? "Compare hypothetical values over 12 months with the source available." : "Compare valores hipotéticos em 12 meses com a fonte disponível."}</p>
    </header>

    <fieldset className="cost-assumptions">
      <legend>{en ? "Scenario assumptions" : "Premissas do cenário"}</legend>
      <div className="cost-presets" role="group" aria-label={en ? "Adoption and time presets" : "Cenários de adesão e tempo"}>
        {scenarios.map(({pt, en: english, adoption, minutes}) => <button
          key={pt}
          type="button"
          aria-pressed={parse(inputs.adoption, fields[1]) === Number(adoption) * 100
            && parse(inputs.minutes, fields[2]) === Number(minutes) * 100}
          onClick={() => change({...inputs, adoption, minutes})}
        >{en ? english : pt}</button>)}
      </div>
      <div className="cost-fields">
        {fields.map(field => {
          const inputId = `${id}-${field.key}`;
          const error = parse(inputs[field.key], field) === null;
          const unit = field.key === "volume" ? (en ? "whole number" : "número inteiro") : (en ? "up to 2 decimal places" : "até 2 casas decimais");
          return <div className="cost-field" key={field.key}>
            <label htmlFor={inputId}>{en ? field.en : field.pt}</label>
            <input
              id={inputId}
              name={field.key}
              type="text"
              inputMode={field.key === "volume" ? "numeric" : field.key === "minutes" ? undefined : "decimal"}
              maxLength={11}
              autoComplete="off"
              required
              aria-invalid={error || undefined}
              aria-describedby={`${inputId}-hint`}
              value={inputs[field.key]}
              onChange={event => change({...inputs, [field.key]: event.currentTarget.value.slice(0, 11)})}
            />
            <small id={`${inputId}-hint`} className={error ? "cost-error" : undefined}>
              {error && (en ? "Enter a value from " : "Informe um valor de ")}
              {number.format(field.min)} {en ? "to" : "a"} {number.format(field.max)} · {unit}
            </small>
          </div>;
        })}
      </div>
    </fieldset>

    <div className="cost-status" role="status" aria-atomic="true">
      {result
        ? <>{en ? "Projected net value over 12 months" : "Saldo projetado em 12 meses"} <strong>{brl.format(result.net)}</strong></>
        : <>{en ? "Correct the indicated fields to calculate the current scenario." : "Corrija os campos indicados para calcular o cenário atual."}</>}
    </div>

    <table className="cost-comparison">
      <caption>{en ? "Comparison over 12 months" : "Comparação em 12 meses"}</caption>
      <thead><tr>
        <th scope="col">{en ? "Measure" : "Medida"}</th>
        <th scope="col">{en ? "Current scenario" : "Cenário atual"}</th>
        <th scope="col">{en ? "Base reference" : "Referência base"}</th>
      </tr></thead>
      <tbody>{rows.map(({title, get, strong}) => <tr className={strong ? "cost-net" : undefined} key={title}>
        <th scope="row">{title}</th>
        <td>{result ? get(result) : unavailable}</td>
        <td>{baseline ? get(baseline) : unavailable}</td>
      </tr>)}</tbody>
    </table>

    <details className="cost-method">
      <summary>{en ? "How the projection works" : "Como a projeção funciona"}</summary>
      <p>{en
        ? "The manual reference is 24 min per case, the mean of four paired rehearsal scripts. Net hours are based on eligible cases × adoption × net minutes ÷ 60. Negative minutes mean added work."
        : "A referência manual é de 24 min por caso, média de quatro roteiros pareados. As horas líquidas são casos elegíveis × adesão × minutos líquidos ÷ 60. Minutos negativos representam trabalho adicional."}</p>
      <p>{en
        ? "Capacity is valued at BRL 90/h. The simulation converts 50% of positive capacity into a realizable benefit and applies all added labor costs. Net value subtracts setup and 12 months of running costs."
        : "A capacidade é valorada a R$ 90/h. A simulação converte 50% da capacidade positiva em benefício realizável e considera todo o custo do trabalho adicional. O saldo desconta implantação e 12 meses de custos recorrentes."}</p>
      <p>{en
        ? "ROI divides net value by total cost. Break-even divides setup cost by monthly benefit after running cost, when that margin is positive. The estimate assumes a constant monthly pace."
        : "O ROI divide o saldo líquido pelo custo total. O equilíbrio divide o custo de implantação pelo benefício mensal após o custo recorrente, quando essa margem é positiva. A estimativa assume ritmo mensal constante."}</p>
    </details>
  </section>;
}
