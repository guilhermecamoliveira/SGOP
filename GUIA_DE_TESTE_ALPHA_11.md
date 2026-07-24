# Guia de teste — SGOP v0.9.0-alpha3

## Fluxo principal
1. Entre como `admin` / `admin123`.
2. No Painel Administrativo, clique em **+ Nova operação**.
3. Preencha os dados e crie a operação.
4. Anote o código de convite gerado.
5. Saia do sistema e crie uma conta própria na aba **Criar conta**.
6. Entre com a nova conta e clique em **Entrar com código**.
7. Informe o código de convite e envie a solicitação.
8. Entre novamente como administrador, selecione a operação e aprove a solicitação.
9. Entre com a conta do usuário e confirme que a operação aparece e que as permissões correspondem ao papel aprovado.

## Observação
Nesta versão local de teste, o código só encontra operações já existentes no mesmo armazenamento do navegador. Na versão com servidor, a busca e a aprovação serão sincronizadas entre aparelhos.
