import { useRef } from "react";
import { CONTACT_EMAIL } from "../contact";
import { buildProblemReportMailto } from "../diagnostics";
import { Icon } from "./Icon";
import { ProgressDataControls } from "./ProgressDataControls";
import { useFocusTrap } from "./useFocusTrap";

export type InfoTopic = "about" | "privacy" | "credits";

const TOPIC_TITLES: Record<InfoTopic, { eyebrow: string; title: string }> = {
  about: { eyebrow: "Sobre o projeto", title: "Um laboratório aberto de mecânica" },
  privacy: { eyebrow: "Privacidade", title: "Seus dados ficam neste aparelho" },
  credits: { eyebrow: "Créditos e licenças", title: "Quem fez e o que pode reusar" },
};

type InfoSheetProps = {
  topic: InfoTopic;
  onClose: () => void;
};

function ExternalLink({ href, children }: { href: string; children: string }) {
  return (
    <a className="info-link" href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> (abre em nova aba)</span>
    </a>
  );
}

function AboutContent() {
  return (
    <>
      <p className="info-sheet__lead">
        O Motor Aberto é um laboratório educativo independente para explorar a mecânica automotiva
        por dentro: catálogo de peças, procedimentos guiados, quiz e vista 3D interativa.
      </p>
      <section className="info-sheet__section" aria-labelledby="info-about-focus">
        <h3 id="info-about-focus">Foco atual: Gol G2 com AP-1600</h3>
        <p>
          O primeiro laboratório estuda o Volkswagen Gol CLi 1.6 1995 (G2/AB9), motor AP-1600 código
          UNC com injeção eletrônica monoponto. O objetivo é entender cada sistema com clareza antes
          de mexer em um carro real, sempre citando fontes e indicando o nível de revisão do
          conteúdo.
        </p>
      </section>
      <section className="info-sheet__section" aria-labelledby="info-about-scope">
        <h3 id="info-about-scope">O que você encontra aqui</h3>
        <ul>
          <li>Catálogo ilustrado com função, localização, OEMs e conexões mecânicas.</li>
          <li>Procedimentos passo a passo com ferramentas, segurança e torques de referência.</li>
          <li>Quiz de identificação e modo desafio com progresso salvo no aparelho.</li>
          <li>Vista 3D do motor e do carro completo, com peças selecionáveis e modo explodido.</li>
        </ul>
      </section>
      <section className="info-sheet__section" aria-labelledby="info-about-disclaimer">
        <h3 id="info-about-disclaimer">Aviso importante</h3>
        <p>
          Conteúdo educativo em revisão contínua. Não substitui o manual do fabricante, normas de
          segurança nem a avaliação de um mecânico profissional. Este projeto é independente e não
          tem vínculo com a Volkswagen ou qualquer montadora.
        </p>
      </section>
      <section className="info-sheet__section" aria-labelledby="info-about-contact">
        <h3 id="info-about-contact">Contato</h3>
        <p>
          Dúvidas, correções técnicas ou sugestões:{" "}
          <a className="info-link" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
          .
        </p>
        <p>
          Encontrou um erro?{" "}
          <a className="info-link" href={buildProblemReportMailto(CONTACT_EMAIL)}>
            Relatar um problema técnico
          </a>{" "}
          — abre seu e-mail com um diagnóstico local que você revisa antes de enviar. Nada é enviado
          automaticamente.
        </p>
      </section>
    </>
  );
}

function PrivacyContent() {
  return (
    <>
      <p className="info-sheet__lead">
        O Motor Aberto não pede cadastro, não tem login nem backend e não usa cookies de
        rastreamento, analytics ou publicidade de terceiros.
      </p>
      <section className="info-sheet__section" aria-labelledby="info-privacy-local">
        <h3 id="info-privacy-local">O que fica guardado no seu navegador</h3>
        <p>
          Procedimentos concluídos, progresso da trilha guiada, modo desafio, melhor pontuação do
          quiz e escolhas de interface são salvos apenas em <code>localStorage</code>, neste
          aparelho e neste navegador. Essas informações não são enviadas para nenhum servidor do
          projeto.
        </p>
      </section>
      <section className="info-sheet__section" aria-labelledby="info-privacy-diagnostics">
        <h3 id="info-privacy-diagnostics">Diagnóstico técnico local</h3>
        <p>
          O app guarda neste navegador os últimos erros técnicos (até 10 mensagens curtas, sem stack
          trace nem dados pessoais) para facilitar um relato. Nada é enviado automaticamente: o link
          “Relatar um problema técnico” apenas abre o seu cliente de e-mail com um resumo que você
          pode revisar e editar. Esses dados também entram no backup local.
        </p>
      </section>
      <section className="info-sheet__section" aria-labelledby="info-privacy-pwa">
        <h3 id="info-privacy-pwa">Modo offline (PWA)</h3>
        <p>
          O aplicativo usa o cache do navegador para guardar os arquivos e os modelos 3D já
          visitados, permitindo abrir o conteúdo sem internet. Esse cache fica no seu aparelho e
          pode ser apagado nas configurações do navegador (dados do site).
        </p>
      </section>
      <section className="info-sheet__section" aria-labelledby="info-privacy-vehicle">
        <h3 id="info-privacy-vehicle">Dados do veículo</h3>
        <p>
          Placa, VIN, RENAVAM e número do motor não são publicados nem versionados. O conteúdo
          público usa apenas a identificação do modelo e da versão.
        </p>
      </section>
      <section className="info-sheet__section" aria-labelledby="info-privacy-links">
        <h3 id="info-privacy-links">Links externos e fontes</h3>
        <p>
          As fontes tipográficas são auto-hospedadas e o app não carrega recursos de terceiros em
          uso normal. Ao clicar em um link de fonte ou crédito, você visita um site externo, que
          segue a própria política de privacidade.
        </p>
      </section>
      <section className="info-sheet__section" aria-labelledby="info-privacy-erase">
        <h3 id="info-privacy-erase">Exportar, importar ou apagar seu progresso</h3>
        <p>
          O backup é um arquivo JSON gerado e guardado por você. Importar substitui o progresso
          atual neste aparelho; apagar remove os dados do Motor Aberto sem afetar outras chaves do
          navegador. Também é possível limpar tudo nas configurações do navegador.
        </p>
        <ProgressDataControls />
      </section>
      <p className="info-sheet__updated">Última atualização: dezembro de 2026.</p>
    </>
  );
}

function CreditsContent() {
  return (
    <>
      <p className="info-sheet__lead">
        O projeto combina conteúdo e modelos próprios com um modelo veicular de terceiro sob licença
        aberta. As atribuições abaixo acompanham o app.
      </p>
      <section className="info-sheet__section" aria-labelledby="info-credits-code">
        <h3 id="info-credits-code">Código, conteúdo e marca</h3>
        <ul>
          <li>Código-fonte: licença MIT.</li>
          <li>Textos, dados, identidade visual e modelos próprios: CC BY-SA 4.0.</li>
          <li>
            Modelos <code>ap1600.glb</code>, <code>underbody.glb</code>,{" "}
            <code>gol-details.glb</code> e <code>gol-wheels.glb</code>: originais do Motor Aberto,
            CC BY-SA 4.0.
          </li>
        </ul>
      </section>
      <section className="info-sheet__section" aria-labelledby="info-credits-car">
        <h3 id="info-credits-car">Modelo externo do Gol G2</h3>
        <p>
          <strong>2000 Volkswagen Gol</strong>, de Car Simulator 2-Preview (playmode280513), no
          Sketchfab, licenciado em{" "}
          <ExternalLink href="https://creativecommons.org/licenses/by/4.0/">
            Creative Commons Attribution 4.0 (CC BY 4.0)
          </ExternalLink>
          . Alterações no Motor Aberto: conversão para GLB, normalização de dimensões e eixos,
          pintura externa vermelha com clearcoat, rodas escuras, separação entre carroceria e rodas,
          acabamentos próprios e compressão Meshopt.
        </p>
        <p>
          Obra original:{" "}
          <ExternalLink href="https://sketchfab.com/3d-models/2000-volkswagen-gol-3cea48f13077441d9102f3ed39d0fd03">
            2000 Volkswagen Gol no Sketchfab
          </ExternalLink>
          .
        </p>
      </section>
      <section className="info-sheet__section" aria-labelledby="info-credits-fonts">
        <h3 id="info-credits-fonts">Fontes tipográficas</h3>
        <p>
          Saira, Saira Condensed e JetBrains Mono são distribuídas sob a{" "}
          <ExternalLink href="https://openfontlicense.org/">SIL Open Font License 1.1</ExternalLink>
          , auto-hospedadas em <code>public/fonts/</code> junto com as licenças originais.
        </p>
      </section>
      <section className="info-sheet__section" aria-labelledby="info-credits-third-party">
        <h3 id="info-credits-third-party">Referências e marcas</h3>
        <p>
          Manuais, catálogos, imagens e números de peças de terceiros pertencem aos seus donos e são
          citados apenas como referência educacional. Volkswagen, Gol e AP são marcas de seus
          respectivos proprietários.
        </p>
      </section>
    </>
  );
}

export function InfoSheet({ topic, onClose }: InfoSheetProps) {
  const dialogRef = useRef<HTMLElement>(null);
  useFocusTrap(dialogRef);
  const { eyebrow, title } = TOPIC_TITLES[topic];

  return (
    <>
      <button
        type="button"
        className="sheet-backdrop"
        aria-label={`Fechar ${eyebrow.toLowerCase()}`}
        onClick={onClose}
      />
      <section
        ref={dialogRef}
        id="info-sheet"
        tabIndex={-1}
        className="help-sheet info-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="info-title"
        data-testid="info-sheet"
        data-topic={topic}
      >
        <div className="help-sheet__head">
          <div>
            <span className="eyebrow">{eyebrow}</span>
            <h2 id="info-title">{title}</h2>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label={`Fechar ${eyebrow.toLowerCase()}`}
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="info-sheet__body">
          {topic === "about" ? <AboutContent /> : null}
          {topic === "privacy" ? <PrivacyContent /> : null}
          {topic === "credits" ? <CreditsContent /> : null}
        </div>
      </section>
    </>
  );
}
