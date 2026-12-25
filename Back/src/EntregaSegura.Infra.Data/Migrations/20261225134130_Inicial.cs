using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EntregaSegura.Infra.Data.Migrations
{
    /// <inheritdoc />
    public partial class Inicial : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "TB_CONDOMINIOS",
                columns: table => new
                {
                    CND_ID = table.Column<int>(type: "int", nullable: false, comment: "Chave primária do condomínio")
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CND_NOME = table.Column<string>(type: "varchar(100)", nullable: false, comment: "Nome do condomínio"),
                    CND_CNPJ = table.Column<string>(type: "varchar(14)", nullable: false, comment: "CNPJ do condomínio"),
                    CND_TELEFONE = table.Column<string>(type: "varchar(11)", nullable: false, comment: "Telefone do condomínio"),
                    CND_EMAIL = table.Column<string>(type: "varchar(100)", nullable: false, comment: "E-mail do condomínio"),
                    CND_CEP = table.Column<string>(type: "varchar(8)", nullable: false, comment: "CEP do endereço do condomínio"),
                    CND_LOGRADOURO = table.Column<string>(type: "varchar(100)", nullable: false, comment: "Logradouro do endereço do condomínio"),
                    CND_NUMERO = table.Column<int>(type: "int", nullable: false, comment: "Número do endereço do condomínio"),
                    CND_BAIRRO = table.Column<string>(type: "varchar(50)", nullable: false, comment: "Bairro do endereço do condomínio"),
                    CND_CIDADE = table.Column<string>(type: "varchar(50)", nullable: false, comment: "Cidade do endereço do condomínio"),
                    CND_ESTADO = table.Column<string>(type: "varchar(2)", nullable: false, comment: "Estado do endereço do condomínio"),
                    CND_QTD_UNIDADES = table.Column<int>(type: "int", nullable: false, comment: "Quantidade de unidades por andar"),
                    CND_QTD_BLOCOS = table.Column<int>(type: "int", nullable: false, comment: "Quantidade de blocos do condomínio"),
                    CND_QTD_ANDARES = table.Column<int>(type: "int", nullable: false, comment: "Quantidade de andares por bloco"),
                    CND_DATA_CRIACAO = table.Column<DateTime>(type: "datetime2", nullable: false, comment: "Data de criação do registro, em UTC"),
                    CND_DATA_ATUALIZACAO = table.Column<DateTime>(type: "datetime2", nullable: false, comment: "Data da última atualização do registro, em UTC")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CONDOMINIOS", x => x.CND_ID);
                });

            migrationBuilder.CreateTable(
                name: "TB_PESSOAS",
                columns: table => new
                {
                    PES_ID = table.Column<int>(type: "int", nullable: false, comment: "Chave primária da pessoa")
                        .Annotation("SqlServer:Identity", "1, 1"),
                    PES_NOME = table.Column<string>(type: "varchar(100)", nullable: false, comment: "Nome da pessoa"),
                    PES_CPF = table.Column<string>(type: "varchar(11)", nullable: false, comment: "CPF da pessoa"),
                    PES_TELEFONE = table.Column<string>(type: "varchar(11)", nullable: false, comment: "Telefone da pessoa"),
                    PES_EMAIL = table.Column<string>(type: "varchar(100)", nullable: false, comment: "E-mail da pessoa"),
                    PES_DATA_CRIACAO = table.Column<DateTime>(type: "datetime2", nullable: false, comment: "Data de criação do registro, em UTC"),
                    PES_DATA_ATUALIZACAO = table.Column<DateTime>(type: "datetime2", nullable: false, comment: "Data da última atualização do registro, em UTC")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PESSOAS", x => x.PES_ID);
                });

            migrationBuilder.CreateTable(
                name: "TB_TRANSPORTADORAS",
                columns: table => new
                {
                    TRA_ID = table.Column<int>(type: "int", nullable: false, comment: "Chave primária da transportadora")
                        .Annotation("SqlServer:Identity", "1, 1"),
                    TRA_NOME = table.Column<string>(type: "varchar(100)", nullable: false, comment: "Nome da transportadora"),
                    TRA_CNPJ = table.Column<string>(type: "varchar(14)", nullable: true, comment: "CNPJ da transportadora"),
                    TRA_TELEFONE = table.Column<string>(type: "varchar(11)", nullable: true, comment: "Telefone da transportadora"),
                    TRA_EMAIL = table.Column<string>(type: "varchar(100)", nullable: true, comment: "E-mail da transportadora"),
                    TRA_DATA_CRIACAO = table.Column<DateTime>(type: "datetime2", nullable: false, comment: "Data de criação do registro, em UTC"),
                    TRA_DATA_ATUALIZACAO = table.Column<DateTime>(type: "datetime2", nullable: false, comment: "Data da última atualização do registro, em UTC")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TRANSPORTADORAS", x => x.TRA_ID);
                });

            migrationBuilder.CreateTable(
                name: "TB_UNIDADES",
                columns: table => new
                {
                    UND_ID = table.Column<int>(type: "int", nullable: false, comment: "Chave primária da unidade")
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CON_ID = table.Column<int>(type: "int", nullable: false, comment: "Chave estrangeira do condomínio"),
                    UND_NUMERO = table.Column<int>(type: "int", nullable: false, comment: "Número da unidade"),
                    UND_ANDAR = table.Column<int>(type: "int", nullable: false, comment: "Andar da unidade"),
                    UND_BLOCO = table.Column<int>(type: "int", nullable: false, comment: "Bloco da unidade"),
                    UND_DATA_CRIACAO = table.Column<DateTime>(type: "datetime2", nullable: false, comment: "Data de criação do registro, em UTC"),
                    UND_DATA_ATUALIZACAO = table.Column<DateTime>(type: "datetime2", nullable: false, comment: "Data da última atualização do registro, em UTC")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UNIDADES", x => x.UND_ID);
                    table.ForeignKey(
                        name: "FK_UNIDADES_CONDOMINIOS",
                        column: x => x.CON_ID,
                        principalTable: "TB_CONDOMINIOS",
                        principalColumn: "CND_ID",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "TB_FUNCIONARIOS",
                columns: table => new
                {
                    FUN_ID = table.Column<int>(type: "int", nullable: false, comment: "Chave primária do funcionário")
                        .Annotation("SqlServer:Identity", "1, 1"),
                    FUN_DATA_ADMISSAO = table.Column<DateOnly>(type: "date", nullable: false, comment: "Data de admissão do funcionário"),
                    FUN_DATA_DEMISSAO = table.Column<DateOnly>(type: "date", nullable: true, comment: "Data de demissão do funcionário"),
                    FUN_CARGO = table.Column<int>(type: "int", nullable: false, comment: "Cargo do funcionário"),
                    FUN_PESSOA_ID = table.Column<int>(type: "int", nullable: false, comment: "Chave estrangeira da pessoa"),
                    FUN_CONDOMINIO_ID = table.Column<int>(type: "int", nullable: false, comment: "Chave estrangeira do condomínio"),
                    FUN_DATA_CRIACAO = table.Column<DateTime>(type: "datetime2", nullable: false, comment: "Data de criação do registro, em UTC"),
                    FUN_DATA_ATUALIZACAO = table.Column<DateTime>(type: "datetime2", nullable: false, comment: "Data da última atualização do registro, em UTC")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_FUNCIONARIOS", x => x.FUN_ID);
                    table.ForeignKey(
                        name: "FK_FUNCIONARIOS_PESSOA",
                        column: x => x.FUN_PESSOA_ID,
                        principalTable: "TB_PESSOAS",
                        principalColumn: "PES_ID",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_FUNCIONARIO_CONDOMINIO",
                        column: x => x.FUN_CONDOMINIO_ID,
                        principalTable: "TB_CONDOMINIOS",
                        principalColumn: "CND_ID",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "TB_USUARIOS",
                columns: table => new
                {
                    USR_ID = table.Column<int>(type: "int", nullable: false, comment: "Chave primária do usuário")
                        .Annotation("SqlServer:Identity", "1, 1"),
                    USR_LOGIN = table.Column<string>(type: "varchar(100)", nullable: false, comment: "Login do usuário"),
                    USR_SENHA = table.Column<string>(type: "varchar(200)", nullable: false, comment: "Hash da senha do usuário"),
                    USR_PERFIL = table.Column<int>(type: "int", nullable: false, comment: "Perfil de acesso do usuário"),
                    USR_FOTO = table.Column<string>(type: "varchar(100)", nullable: true, comment: "Foto do usuário"),
                    USR_PESSOA_ID = table.Column<int>(type: "int", nullable: false, comment: "Chave estrangeira da pessoa do usuário"),
                    USR_DEVE_TROCAR_SENHA = table.Column<bool>(type: "bit", nullable: false, comment: "Indica que a senha é provisória e deve ser trocada no próximo acesso"),
                    USR_SELO_SEGURANCA = table.Column<string>(type: "varchar(32)", nullable: false, comment: "Muda com senha, login ou perfil e invalida os tokens já emitidos"),
                    USR_DATA_CRIACAO = table.Column<DateTime>(type: "datetime2", nullable: false, comment: "Data de criação do registro, em UTC"),
                    USR_DATA_ATUALIZACAO = table.Column<DateTime>(type: "datetime2", nullable: false, comment: "Data da última atualização do registro, em UTC")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_USUARIOS", x => x.USR_ID);
                    table.ForeignKey(
                        name: "FK_USUARIOS_PESSOAS",
                        column: x => x.USR_PESSOA_ID,
                        principalTable: "TB_PESSOAS",
                        principalColumn: "PES_ID",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "TB_MORADORES",
                columns: table => new
                {
                    MOR_ID = table.Column<int>(type: "int", nullable: false, comment: "Chave primária do morador")
                        .Annotation("SqlServer:Identity", "1, 1"),
                    MOR_RAMAL = table.Column<int>(type: "int", nullable: false, comment: "Ramal do morador"),
                    MOR_UNIDADE_ID = table.Column<int>(type: "int", nullable: false, comment: "Chave estrangeira da unidade do morador"),
                    MOR_PESSOA_ID = table.Column<int>(type: "int", nullable: false, comment: "Chave estrangeira da pessoa do morador"),
                    MOR_DATA_CRIACAO = table.Column<DateTime>(type: "datetime2", nullable: false, comment: "Data de criação do registro, em UTC"),
                    MOR_DATA_ATUALIZACAO = table.Column<DateTime>(type: "datetime2", nullable: false, comment: "Data da última atualização do registro, em UTC")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_MORADORES", x => x.MOR_ID);
                    table.ForeignKey(
                        name: "FK_MORADORES_PESSOA",
                        column: x => x.MOR_PESSOA_ID,
                        principalTable: "TB_PESSOAS",
                        principalColumn: "PES_ID",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_MORADORES_UNIDADES",
                        column: x => x.MOR_UNIDADE_ID,
                        principalTable: "TB_UNIDADES",
                        principalColumn: "UND_ID",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "TB_ENTREGAS",
                columns: table => new
                {
                    ETG_ID = table.Column<int>(type: "int", nullable: false, comment: "Chave primária da entrega")
                        .Annotation("SqlServer:Identity", "1, 1"),
                    TRA_ID = table.Column<int>(type: "int", nullable: false, comment: "Chave estrangeira da transportadora"),
                    FUN_ID = table.Column<int>(type: "int", nullable: false, comment: "Chave estrangeira do funcionário"),
                    MOR_ID = table.Column<int>(type: "int", nullable: false, comment: "Chave estrangeira do morador"),
                    ETG_DATA_RECEBIMENTO = table.Column<DateOnly>(type: "date", nullable: false, comment: "Data de recebimento da entrega"),
                    ETG_DATA_RETIRADA = table.Column<DateTime>(type: "datetime2", nullable: true, comment: "Data e hora da retirada da entrega, em UTC"),
                    ETG_DESCRICAO = table.Column<string>(type: "varchar(100)", nullable: false, comment: "Descrição da entrega"),
                    ETG_STATUS = table.Column<int>(type: "int", nullable: false, comment: "Status da entrega"),
                    ETG_DATA_CRIACAO = table.Column<DateTime>(type: "datetime2", nullable: false, comment: "Data de criação do registro, em UTC"),
                    ETG_DATA_ATUALIZACAO = table.Column<DateTime>(type: "datetime2", nullable: false, comment: "Data da última atualização do registro, em UTC")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ENTREGAS", x => x.ETG_ID);
                    table.ForeignKey(
                        name: "FK_ENTREGA_FUNCIONARIO",
                        column: x => x.FUN_ID,
                        principalTable: "TB_FUNCIONARIOS",
                        principalColumn: "FUN_ID",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_ENTREGA_MORADOR",
                        column: x => x.MOR_ID,
                        principalTable: "TB_MORADORES",
                        principalColumn: "MOR_ID",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_ENTREGA_TRANSPORTADORA",
                        column: x => x.TRA_ID,
                        principalTable: "TB_TRANSPORTADORAS",
                        principalColumn: "TRA_ID",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_CONDOMINIOS_CNPJ",
                table: "TB_CONDOMINIOS",
                column: "CND_CNPJ",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_CONDOMINIOS_EMAIL",
                table: "TB_CONDOMINIOS",
                column: "CND_EMAIL",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_CONDOMINIOS_NOME",
                table: "TB_CONDOMINIOS",
                column: "CND_NOME",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_TB_ENTREGAS_FUN_ID",
                table: "TB_ENTREGAS",
                column: "FUN_ID");

            migrationBuilder.CreateIndex(
                name: "IX_TB_ENTREGAS_MOR_ID",
                table: "TB_ENTREGAS",
                column: "MOR_ID");

            migrationBuilder.CreateIndex(
                name: "IX_TB_ENTREGAS_TRA_ID",
                table: "TB_ENTREGAS",
                column: "TRA_ID");

            migrationBuilder.CreateIndex(
                name: "IX_TB_FUNCIONARIOS_FUN_CONDOMINIO_ID",
                table: "TB_FUNCIONARIOS",
                column: "FUN_CONDOMINIO_ID");

            migrationBuilder.CreateIndex(
                name: "IX_TB_FUNCIONARIOS_FUN_PESSOA_ID",
                table: "TB_FUNCIONARIOS",
                column: "FUN_PESSOA_ID",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_TB_MORADORES_MOR_PESSOA_ID",
                table: "TB_MORADORES",
                column: "MOR_PESSOA_ID",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_TB_MORADORES_MOR_UNIDADE_ID",
                table: "TB_MORADORES",
                column: "MOR_UNIDADE_ID");

            migrationBuilder.CreateIndex(
                name: "IX_PESSOAS_CPF",
                table: "TB_PESSOAS",
                column: "PES_CPF",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_PESSOAS_EMAIL",
                table: "TB_PESSOAS",
                column: "PES_EMAIL",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_PESSOAS_TELEFONE",
                table: "TB_PESSOAS",
                column: "PES_TELEFONE",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_TRANSPORTADORAS_CNPJ",
                table: "TB_TRANSPORTADORAS",
                column: "TRA_CNPJ",
                unique: true,
                filter: "[TRA_CNPJ] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_TRANSPORTADORAS_EMAIL",
                table: "TB_TRANSPORTADORAS",
                column: "TRA_EMAIL",
                unique: true,
                filter: "[TRA_EMAIL] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_TRANSPORTADORAS_NOME",
                table: "TB_TRANSPORTADORAS",
                column: "TRA_NOME",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_TRANSPORTADORAS_TELEFONE",
                table: "TB_TRANSPORTADORAS",
                column: "TRA_TELEFONE",
                unique: true,
                filter: "[TRA_TELEFONE] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_UNIDADES_CONDOMINIO_BLOCO_ANDAR_NUMERO",
                table: "TB_UNIDADES",
                columns: new[] { "CON_ID", "UND_BLOCO", "UND_ANDAR", "UND_NUMERO" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_TB_USUARIOS_USR_PESSOA_ID",
                table: "TB_USUARIOS",
                column: "USR_PESSOA_ID",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_USR_LOGIN",
                table: "TB_USUARIOS",
                column: "USR_LOGIN",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "TB_ENTREGAS");

            migrationBuilder.DropTable(
                name: "TB_USUARIOS");

            migrationBuilder.DropTable(
                name: "TB_FUNCIONARIOS");

            migrationBuilder.DropTable(
                name: "TB_MORADORES");

            migrationBuilder.DropTable(
                name: "TB_TRANSPORTADORAS");

            migrationBuilder.DropTable(
                name: "TB_PESSOAS");

            migrationBuilder.DropTable(
                name: "TB_UNIDADES");

            migrationBuilder.DropTable(
                name: "TB_CONDOMINIOS");
        }
    }
}
