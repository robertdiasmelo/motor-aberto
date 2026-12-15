# Modelos 3D de runtime

## `gol-g2.glb`

- **Obra original:** [2000 Volkswagen Gol](https://sketchfab.com/3d-models/2000-volkswagen-gol-3cea48f13077441d9102f3ed39d0fd03), de **Car Simulator 2-Preview** (`playmode280513`), no Sketchfab.
- **Licença:** [Creative Commons Attribution 4.0 (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/).
- **Alterações no Motor Aberto:** conversão para GLB com texturas recuperadas, dimensões normalizadas para 3,807 m, pintura externa trocada para vermelho com clearcoat, rodas/calotas em preto, separação entre carroceria e rodas para raio-X/seleção, compressão Meshopt via `gltfpack`.
- **Observação:** o asset representa um Gol G2 de duas portas usado como referência visual; medidas técnicas e informações mecânicas continuam vindo do catálogo/manuais do projeto, não do modelo de terceiros.

## `ap1600.glb` (e `apps/web/src/viewer/ap1600-manifest.json`)

Gerados pelo script próprio [`tools/blender/build_ap1600.py`](../../../tools/blender/build_ap1600.py) (Blender 4.3 headless), com 25 nós nomeados pelo `partId`, materiais PBR e compressão Meshopt. O conteúdo é original do Motor Aberto (CC BY-SA 4.0). Para regenerar:

```bash
blender --background --factory-startup --python tools/blender/build_ap1600.py
npx gltfpack -i apps/web/public/models/ap1600.glb -o /tmp/ap1600-packed.glb -cc -kn -km -ke
mv /tmp/ap1600-packed.glb apps/web/public/models/ap1600.glb
```

## `underbody.glb`

Gerado por [`tools/blender/build_underbody.py`](../../../tools/blender/build_underbody.py) (próprio, CC BY-SA 4.0), 856 KB com Meshopt. Contém os sistemas `system.body` (assoalho estampado, túnel, travessas, escudos térmicos, caixa de estepe), `system.exhaust` (downpipe, flexível, catalisador, ressonador, silencioso oval, ponteira e suportes), `system.fuel` (tanque estampado com cintas, pescoço, linhas e filtro), `system.transmission` (embreagem, câmbio 5m, diferencial, semi-eixos e coifas), `system.suspension` (McPherson com molas helicoidais, bandejas, barra estabilizadora, direção, eixo de torção traseiro, molas e amortecedores) e `system.brakes` (discos, pinças, tambores, linhas, cilindro mestre e booster). Para regenerar:

```bash
blender --background --factory-startup --python tools/blender/build_underbody.py
npx gltfpack -i apps/web/public/models/underbody.glb -o /tmp/underbody-packed.glb -cc -kn -km -ke
mv /tmp/underbody-packed.glb apps/web/public/models/underbody.glb
```
