# 🏡 Nossa Casa — Lista de Presentes

Site de lista de presentes de **Paulo & Mariana** para a nova casa!

---

## 📁 Estrutura do Projeto

```
nossacasa/
├── index.html              ← Página principal
├── produtos.json           ← Lista de produtos (você edita aqui!)
├── css/
│   └── style.css           ← Estilos
├── js/
│   ├── firebase-config.js  ← Configuração do Firebase
│   └── app.js              ← Lógica da aplicação
└── assets/
    ├── placeholder.svg     ← Imagem padrão para produtos sem foto
    └── imagens/
        ├── sofa.jpg
        ├── mesa-jantar.jpg
        └── ...             ← Suas fotos aqui!
```

---

## 🖼️ Como adicionar imagens dos produtos

1. Coloque as fotos na pasta `assets/imagens/`
2. No `produtos.json`, atualize o campo `"imagem_capa"` com o caminho correto:
   ```json
   "imagem_capa": "assets/imagens/nome-do-arquivo.jpg"
   ```
3. Para imagens extras no modal de detalhes:
   ```json
   "imagens_extras": [
     "assets/imagens/sofa-detalhe.jpg",
     "assets/imagens/sofa-ambiente.jpg"
   ]
   ```

---

## ➕ Como adicionar um novo produto

Copie este bloco no `produtos.json` (dentro dos colchetes `[...]`, separado por vírgula):

```json
{
  "id": "id-unico-do-produto",
  "nome": "Nome do Produto",
  "marca": "Nome da Marca",
  "preco_medio": 1500.00,
  "imagem_capa": "assets/imagens/foto.jpg",
  "descricao_curta": "Descrição curta que aparece no card.",
  "detalhes": {
    "descricao_completa": "Descrição detalhada do produto.",
    "medidas": "1,00m (L) × 0,50m (P) × 0,80m (A)",
    "cores_preferidas": "Branco ou off-white.",
    "observacoes": "Observações adicionais.",
    "endereco_entrega": "Nos consultar antes de comprar 😊",
    "link_loja": "https://www.linkdoproduto.com.br",
    "imagens_extras": []
  }
}
```

> ⚠️ **Atenção:** O `"id"` precisa ser único para cada produto. Use letras minúsculas e hífens, sem espaços ou acentos.

---

## 🌐 Como publicar no GitHub Pages

1. Crie um repositório no GitHub chamado `nossacasa`
2. Faça o upload de todos os arquivos para o repositório
3. Vá em **Settings → Pages**
4. Em "Source", selecione **main branch** e pasta **/ (root)**
5. Clique em **Save**
6. Aguarde alguns minutos — o site ficará em: `https://nossacasa.github.io`

---

## 🔥 Firebase — Regras de Segurança (após 30 dias)

Quando o período de teste expirar, acesse o Firebase Console → Firestore → Regras e cole:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /usuarios/{doc} {
      allow read: if false;
      allow write: if true;
    }
    match /escolhas/{doc} {
      allow read: if true;
      allow write: if true;
    }
  }
}
```

---

Feito com ❤️ por Claude para Paulo & Mariana 🏡
