import { useState } from "react";
import { readVehicleStorage, writeVehicleStorage } from "../storage";
import { Icon } from "./Icon";

const ONBOARDING_KEY = "onboarding-v1";

type OnboardingTutorialProps = {
  vehicleId: string;
  hasViewer: boolean;
  onOpen3D: () => void;
  onOpenProcedures: () => void;
  onOpenSamplePart: () => void;
  onOpenPath?: () => void;
};

function CatalogIllustration() {
  return (
    <svg
      viewBox="0 0 320 180"
      role="img"
      aria-label="Ilustração de cartões de peças ao lado da ficha técnica com botão Ver no 3D"
    >
      <rect width="320" height="180" rx="10" fill="#0d0d0d" />
      <g stroke="#232323">
        <path d="M0 30H320M0 60H320M0 90H320M0 120H320M0 150H320" />
        <path d="M40 0V180M80 0V180M120 0V180M160 0V180M200 0V180M240 0V180M280 0V180" />
      </g>
      <rect x="22" y="24" width="74" height="54" rx="5" fill="#171717" stroke="#3b3b3b" />
      <rect x="32" y="34" width="32" height="4" rx="2" fill="#f0b35a" />
      <rect x="32" y="46" width="54" height="5" rx="2" fill="#cfc8bc" />
      <rect x="32" y="57" width="44" height="4" rx="2" fill="#615c54" />
      <rect x="32" y="66" width="26" height="4" rx="2" fill="#d93a2f" />

      <rect x="22" y="92" width="74" height="62" rx="5" fill="#1b1513" stroke="#f0b35a" />
      <rect x="32" y="102" width="32" height="4" rx="2" fill="#f0b35a" />
      <rect x="32" y="114" width="54" height="5" rx="2" fill="#f7f1e7" />
      <rect x="32" y="125" width="44" height="4" rx="2" fill="#8f897f" />
      <rect x="32" y="136" width="50" height="4" rx="2" fill="#8f897f" />

      <rect x="116" y="24" width="182" height="130" rx="5" fill="#141414" stroke="#343434" />
      <rect x="130" y="36" width="58" height="6" rx="3" fill="#f7f1e7" />
      <rect x="130" y="50" width="152" height="4" rx="2" fill="#5e5951" />
      <rect x="130" y="62" width="132" height="4" rx="2" fill="#5e5951" />
      <rect x="130" y="78" width="70" height="10" rx="3" fill="#272727" />
      <rect x="130" y="98" width="70" height="10" rx="3" fill="#272727" />
      <rect x="130" y="122" width="96" height="20" rx="4" fill="#d93a2f" />
      <rect x="154" y="130" width="48" height="4" rx="2" fill="#fff" />
      <path d="M212 46l14 0M226 46l-5-4M226 46l-5 4" stroke="#f0b35a" strokeWidth="2" fill="none" />
    </svg>
  );
}

function EngineIllustration() {
  return (
    <svg
      viewBox="0 0 320 180"
      role="img"
      aria-label="Ilustração de um motor em vista explodida com peças separadas e linhas de montagem"
    >
      <rect width="320" height="180" rx="10" fill="#0d0d0d" />
      <g stroke="#1f1f1f">
        <path d="M0 45H320M0 90H320M0 135H320" />
        <path d="M64 0V180M128 0V180M192 0V180M256 0V180" />
      </g>
      <g stroke="#5e5951" strokeDasharray="4 5">
        <path d="M160 32V58M160 78V96M160 122V140" />
        <path d="M86 88H120M200 88H240" />
      </g>
      <rect x="132" y="34" width="56" height="24" rx="4" fill="#2a2a2a" stroke="#8f897f" />
      <rect x="140" y="42" width="18" height="4" rx="2" fill="#f0b35a" />
      <path d="M122 62h76v34h-76z" fill="#1c1c1c" stroke="#f0b35a" strokeWidth="1.5" />
      <circle cx="142" cy="79" r="8" fill="#0f0f0f" stroke="#cfc8bc" strokeWidth="2" />
      <circle cx="176" cy="79" r="8" fill="#0f0f0f" stroke="#cfc8bc" strokeWidth="2" />
      <path d="M112 104h96l-12 22h-72z" fill="#161616" stroke="#d93a2f" />
      <rect x="118" y="138" width="84" height="12" rx="4" fill="#242424" stroke="#615c54" />
      <g fill="#191919" stroke="#8f897f">
        <rect x="60" y="74" width="24" height="28" rx="5" />
        <rect x="238" y="74" width="24" height="28" rx="5" />
      </g>
      <g fill="#f0b35a">
        <circle cx="72" cy="88" r="4" />
        <circle cx="250" cy="88" r="4" />
        <circle cx="160" cy="34" r="4" />
      </g>
      <g fill="none" stroke="#f05b4f">
        <circle cx="160" cy="79" r="47" strokeDasharray="3 6" />
      </g>
    </svg>
  );
}

function ProcedureIllustration() {
  return (
    <svg
      viewBox="0 0 320 180"
      role="img"
      aria-label="Ilustração de um roteiro de procedimento numerado com caixas de ferramenta e etapas concluídas"
    >
      <rect width="320" height="180" rx="10" fill="#0d0d0d" />
      <g stroke="#1f1f1f">
        <path d="M0 45H320M0 90H320M0 135H320" />
      </g>
      <rect x="24" y="22" width="126" height="136" rx="6" fill="#141414" stroke="#343434" />
      <rect x="38" y="36" width="52" height="5" rx="2" fill="#f0b35a" />
      {[0, 1, 2].map((index) => (
        <g key={index} transform={`translate(38 ${58 + index * 30})`}>
          <circle cx="9" cy="9" r="9" fill={index === 0 ? "#d93a2f" : "#232323"} />
          <path
            d={index === 0 ? "M5 9l3 3 5-6" : "M5 9h8"}
            stroke="#f7f1e7"
            strokeWidth="1.8"
            fill="none"
          />
          <rect x="26" y="3" width="68" height="5" rx="2" fill="#cfc8bc" />
          <rect x="26" y="13" width="46" height="4" rx="2" fill="#615c54" />
        </g>
      ))}
      <rect x="174" y="24" width="122" height="62" rx="6" fill="#161616" stroke="#3b3b3b" />
      <rect x="188" y="38" width="42" height="5" rx="2" fill="#f7f1e7" />
      <rect x="188" y="50" width="88" height="4" rx="2" fill="#5e5951" />
      <rect x="188" y="60" width="70" height="4" rx="2" fill="#5e5951" />
      <rect x="174" y="100" width="122" height="58" rx="6" fill="#1b1513" stroke="#f0b35a" />
      <circle cx="196" cy="129" r="12" fill="none" stroke="#f0b35a" strokeWidth="3" />
      <path
        d="M196 121v9l5 4"
        stroke="#f0b35a"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <rect x="220" y="116" width="56" height="5" rx="2" fill="#f7f1e7" />
      <rect x="220" y="128" width="42" height="4" rx="2" fill="#8f897f" />
      <rect x="220" y="140" width="34" height="6" rx="3" fill="#d93a2f" />
    </svg>
  );
}

const STEPS = [
  {
    title: "Explore o catálogo",
    description:
      "Cada cartão é uma peça do motor. Toque para girar o modelo 3D da peça, ler uma explicação em português simples e, se quiser, abrir os dados técnicos do manual.",
    practice: "Abra uma peça de exemplo e veja a ficha técnica ao lado.",
    actionLabel: "Abrir uma peça de exemplo",
    illustration: <CatalogIllustration />,
    action: "part" as const,
  },
  {
    title: "Veja a peça no 3D",
    description:
      "Na Vista 3D você gira o conjunto, aproxima, separa as peças e ativa “Ver internos” para enxergar o que fica escondido.",
    practice: "Abra a vista 3D e selecione uma peça na lista.",
    actionLabel: "Abrir vista 3D",
    illustration: <EngineIllustration />,
    action: "3d" as const,
  },
  {
    title: "Pratique com procedimentos",
    description:
      "Os procedimentos guiados mostram ferramentas, segurança, torques e a peça destacada em cada etapa. O progresso fica salvo neste aparelho.",
    practice: "Comece por uma troca de junta ou teste seus conhecimentos no quiz.",
    actionLabel: "Ver procedimentos",
    illustration: <ProcedureIllustration />,
    action: "procedures" as const,
  },
];

function readCompleted(vehicleId: string): boolean {
  return readVehicleStorage(vehicleId, ONBOARDING_KEY) === "done";
}

export function OnboardingTutorial({
  vehicleId,
  hasViewer,
  onOpen3D,
  onOpenProcedures,
  onOpenSamplePart,
  onOpenPath,
}: OnboardingTutorialProps) {
  const [completed, setCompleted] = useState(() => readCompleted(vehicleId));
  const [tourOpen, setTourOpen] = useState(() => !readCompleted(vehicleId));
  const [stepIndex, setStepIndex] = useState(0);

  const finishTour = () => {
    writeVehicleStorage(vehicleId, ONBOARDING_KEY, "done");
    setCompleted(true);
    setTourOpen(false);
    setStepIndex(0);
  };

  if (completed && !tourOpen) {
    return (
      <section className="start-guide" aria-labelledby="start-guide-title">
        <div className="start-guide__head">
          <span className="eyebrow">Comece por aqui</span>
          <h2 id="start-guide-title">Entenda a mecânica sem complicação</h2>
        </div>
        <ol className="start-guide__steps">
          <li>
            <span className="start-guide__number">1</span>
            <span>Busque ou toque em uma peça e leia a ficha.</span>
          </li>
          <li>
            <span className="start-guide__number">2</span>
            <span>Abra no 3D para ver onde ela fica e como se relaciona.</span>
          </li>
          <li>
            <span className="start-guide__number">3</span>
            <span>Siga um procedimento passo a passo ou teste no quiz.</span>
          </li>
        </ol>
        <div className="start-guide__actions">
          {onOpenPath ? (
            <button type="button" className="primary-button" onClick={onOpenPath}>
              <Icon name="route" />
              Abrir trilha guiada
            </button>
          ) : null}
          <button type="button" className="secondary-button" onClick={onOpen3D}>
            <Icon name="cube" />
            Explorar em 3D
          </button>
          <button type="button" className="secondary-button" onClick={onOpenProcedures}>
            <Icon name="listChecks" />
            Ver procedimentos
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setStepIndex(0);
              setTourOpen(true);
            }}
          >
            <Icon name="help" />
            Rever tutorial
          </button>
        </div>
      </section>
    );
  }

  const step = STEPS[stepIndex] ?? STEPS[0];
  if (!step) {
    return null;
  }
  const isLast = stepIndex === STEPS.length - 1;

  const handlePractice = () => {
    if (step.action === "part") {
      onOpenSamplePart();
    } else if (step.action === "3d") {
      onOpen3D();
    } else {
      onOpenProcedures();
    }
  };

  return (
    <section
      className="onboarding"
      aria-labelledby="onboarding-title"
      data-testid="onboarding-tour"
      data-step={stepIndex + 1}
    >
      <div className="onboarding__top">
        <span className="eyebrow">
          Tour guiado · etapa {stepIndex + 1} de {STEPS.length}
        </span>
        <button type="button" className="onboarding__skip" onClick={finishTour}>
          Pular tour
        </button>
      </div>

      <div className="onboarding__content" aria-live="polite">
        <div className="onboarding__art">{step.illustration}</div>
        <div className="onboarding__copy">
          <h2 id="onboarding-title">{step.title}</h2>
          <p className="onboarding__description">{step.description}</p>
          <p className="onboarding__practice">
            <strong>Pratique:</strong> {step.practice}
          </p>
          {step.action === "3d" && !hasViewer ? null : (
            <button type="button" className="secondary-button" onClick={handlePractice}>
              <Icon
                name={
                  step.action === "part" ? "book" : step.action === "3d" ? "cube" : "listChecks"
                }
              />
              {step.actionLabel}
            </button>
          )}
        </div>
      </div>

      <div className="onboarding__footer">
        <div className="onboarding__dots" aria-hidden="true">
          {STEPS.map((entry, index) => (
            <span
              key={entry.title}
              className={`onboarding__dot${index === stepIndex ? " is-current" : ""}`}
            />
          ))}
        </div>
        <div className="onboarding__actions">
          {stepIndex > 0 ? (
            <button
              type="button"
              className="secondary-button"
              onClick={() => setStepIndex((current) => current - 1)}
            >
              Anterior
            </button>
          ) : null}
          {isLast ? (
            <button type="button" className="primary-button" onClick={finishTour}>
              Concluir tour
            </button>
          ) : (
            <button
              type="button"
              className="primary-button"
              onClick={() => setStepIndex((current) => current + 1)}
            >
              Próximo
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
