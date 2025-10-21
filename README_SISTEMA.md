# 📊 Painel sBots - Sistema de Vendas e Assinatura

Um sistema completo de landing page, vendas e painel de membros para robôs de investimento com integração Mercado Pago.

## ✨ Funcionalidades

### 🏠 Landing Page
- Exibição dos 4 planos (Starter, AlfaSharksFlow, AlfaSharkScalping, Combo)
- Preços e features de cada plano
- Call-to-action para assinatura
- Design moderno com tema escuro

### 💳 Sistema de Pagamento
- Integração com Mercado Pago
- Assinaturas recorrentes
- Webhook para atualizar status automaticamente
- Histórico de pagamentos

### 👤 Autenticação
- Login via Google
- Login com email/senha
- Recuperação de senha
- Perfil de usuário

### 📦 Painel de Membros
- Visualização de assinaturas ativas
- Download de robôs (quando adicionados)
- Acesso a tutoriais em vídeo
- Controle de acesso por plano

### 🛠️ Painel Admin
- Gerenciar robôs por plano
- Adicionar tutoriais em vídeo
- Visualizar assinaturas
- Gerenciar pagamentos

## 🚀 Como Começar

### 1. Acessar a Landing Page
```
https://seu-dominio.com
```

### 2. Assinar um Plano
1. Clique em "Assinar Agora" em qualquer plano
2. Faça login (ou crie uma conta)
3. Revise os detalhes da assinatura
4. Clique em "Continuar para Pagamento"
5. Complete o pagamento no Mercado Pago

### 3. Acessar o Painel de Membros
1. Após assinar, você será redirecionado para o painel
2. Veja suas assinaturas ativas
3. Baixe os robôs disponíveis
4. Assista aos tutoriais

### 4. Acessar o Painel Admin (Apenas Admin)
```
https://seu-dominio.com/admin
```

**Nota**: Apenas usuários com role `admin` podem acessar o painel admin.

## 📋 Planos Disponíveis

| Plano | Preço | Features |
|-------|-------|----------|
| **Starter** | R$ 297/mês | Robô Starter, Suporte básico, Atualizações mensais |
| **AlfaSharksFlow** | R$ 497/mês | Robô Flow, Análise em tempo real, Suporte prioritário |
| **AlfaSharkScalping** | R$ 497/mês | Robô Scalping, Estratégia otimizada, Suporte prioritário |
| **Combo** | R$ 897/mês | Todos os robôs, Suporte VIP 24/7, Consultoria mensal |

## 🔧 Configuração

### Variáveis de Ambiente Necessárias

```env
# Banco de Dados
DATABASE_URL=mysql://user:password@host/database

# JWT
JWT_SECRET=sua_chave_secreta_aleatoria

# Mercado Pago
MERCADO_PAGO_ACCESS_TOKEN=APP_USR-seu-token
MERCADO_PAGO_PUBLIC_KEY=APP_USR-sua-chave-publica

# App
VITE_APP_TITLE=Painel sBots
VITE_APP_LOGO=https://seu-dominio.com/logo.png

# OAuth (Configurado automaticamente)
VITE_OAUTH_PORTAL_URL=https://...
OAUTH_SERVER_URL=https://...
```

### Adicionar Robôs e Tutoriais

#### Via Painel Admin
1. Acesse `/admin`
2. Vá para "Gerenciar Robôs"
3. Selecione o plano
4. Preencha os dados do robô
5. Cole a URL do arquivo
6. Clique em "Adicionar Robô"

#### Via API (Desenvolvimento)

```bash
# Adicionar robô via script
npx tsx scripts/add-product.ts --plan-id=<id> --name="Nome" --file-url="https://..."

# Adicionar tutorial via script
npx tsx scripts/add-tutorial.ts --plan-id=<id> --title="Título" --video-url="https://..."
```

## 📊 Estrutura do Banco de Dados

### Tabelas Principais

**users**
- Usuários do sistema
- Autenticação e perfil

**plans**
- Planos de assinatura
- Preços e features

**subscriptions**
- Assinaturas ativas dos usuários
- Status e datas

**products**
- Robôs disponíveis
- Arquivos e descrições

**tutorials**
- Vídeos tutoriais
- Links e descrições

**payments**
- Histórico de pagamentos
- Status e valores

## 🔐 Segurança

### Boas Práticas Implementadas
✅ Autenticação obrigatória para painel
✅ Validação de permissões (role-based)
✅ HTTPS em produção
✅ Variáveis de ambiente para secrets
✅ Validação de entrada (Zod)
✅ CORS configurado

### Recomendações Adicionais
- Implementar validação de webhook do Mercado Pago
- Adicionar rate limiting
- Usar 2FA para admin
- Fazer backup regular do banco de dados
- Monitorar logs de erro

## 🐛 Troubleshooting

### "Erro ao criar assinatura"
- Verifique se o email está correto
- Confirme que o token do Mercado Pago está válido
- Verifique os logs do servidor

### "Webhook não atualiza status"
- Confirme que a URL do webhook está correta
- Verifique se o domínio é acessível
- Teste com Postman

### "Não consigo fazer login"
- Limpe cookies do navegador
- Verifique se o OAuth está configurado
- Verifique os logs de erro

## 📞 Contato e Suporte

Para dúvidas sobre:
- **Sistema**: Entre em contato com o desenvolvedor
- **Mercado Pago**: https://www.mercadopago.com.br/developers
- **Deploy**: Consulte DEPLOYMENT.md

## 📝 Notas Importantes

1. **Primeiro Acesso**: O primeiro usuário criado será automaticamente promovido a admin
2. **Assinaturas**: As assinaturas são gerenciadas pelo Mercado Pago
3. **Cancelamento**: Usuários podem cancelar assinaturas no painel
4. **Reembolsos**: Processados pelo Mercado Pago

## 🎯 Próximas Melhorias

- [ ] Painel de analytics
- [ ] Sistema de cupons/descontos
- [ ] Integração com mais gateways de pagamento
- [ ] App mobile
- [ ] Sistema de referência
- [ ] Suporte a múltiplas moedas

---

**Versão**: 1.0.0  
**Última atualização**: Outubro 2025  
**Status**: ✅ Pronto para produção

