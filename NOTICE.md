# Avisos de terceiros

## Código

O código do BodyQuest Brasil é distribuído sob a licença MIT (veja [LICENSE](LICENSE)).
Ele é uma versão traduzida, adaptada e ampliada do BodyQuest original de Max Lagrell.

## Modelos 3D anatômicos

Os arquivos `anatomy-male.glb` e `anatomy-female.glb` vêm do pacote npm
[open-anatomy-3d](https://github.com/MervinR07/open-anatomy-3d) (licença
"MIT AND CC-BY-4.0": código MIT, modelos CC BY 4.0). Atribuição exigida:

> Anatomy: BodyParts3D © The Database Center for Life Science (CC BY 4.0);
> female organs: Human Reference Atlas 3D Reference Organs, HuBMAP (CC BY 4.0);
> female body: MakeHuman (CC0). Modified by open-anatomy-3d
> (https://github.com/MervinR07/open-anatomy-3d), CC BY 4.0.

- BodyParts3D: https://lifesciencedb.jp/bp3d/
- Licença CC BY 4.0: https://creativecommons.org/licenses/by/4.0/deed.pt_BR

### Modificações feitas pelo BodyQuest

Os arquivos originais não são alterados. As mudanças acontecem no navegador, ao
carregar o modelo (veja `src/engine.js`):

- a pele do modelo masculino tem a região genital alisada (estilo manequim);
- a uretra que acompanha a malha da bexiga é recortada, porque o jogo desenha a
  sua própria uretra;
- as estruturas do sistema genital (masculino e feminino) e as glândulas mamárias
  não são exibidas;
- as cores vêm do catálogo do open-anatomy-3d, e a pele recebe um material
  translúcido;
- algumas estruturas que o modelo não tem (tireoide, uretra, linfonodos) são
  desenhadas com formas simples, posicionadas a partir do próprio modelo.

## Bibliotecas

- [three.js](https://threejs.org/) (MIT)
- [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh) (MIT)
- [meshoptimizer](https://github.com/zeux/meshoptimizer), decodificador incluído
  no three.js (MIT)
