using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EntregaSegura.Infra.Data.Migrations
{
    /// <inheritdoc />
    public partial class EvolucaoEntregasEFluxos : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "ETG_CODIGO_RETIRADA",
                table: "TB_ENTREGAS",
                type: "varchar(6)",
                nullable: false,
                defaultValue: "",
                comment: "Código numérico de 6 dígitos para retirada da entrega")
                .Annotation("Relational:ColumnOrder", 11);

            migrationBuilder.AddColumn<DateTime>(
                name: "ETG_DATA_NOTIFICACAO",
                table: "TB_ENTREGAS",
                type: "datetime2",
                nullable: true,
                comment: "Data e hora da última notificação da entrega, em UTC")
                .Annotation("Relational:ColumnOrder", 9);

            migrationBuilder.AddColumn<string>(
                name: "ETG_OBSERVACOES",
                table: "TB_ENTREGAS",
                type: "varchar(300)",
                nullable: true,
                comment: "Observações adicionais sobre a entrega")
                .Annotation("Relational:ColumnOrder", 10);

            migrationBuilder.AddColumn<string>(
                name: "ETG_RETIRADO_POR",
                table: "TB_ENTREGAS",
                type: "varchar(100)",
                nullable: true,
                comment: "Nome da pessoa que retirou a entrega")
                .Annotation("Relational:ColumnOrder", 12);

            migrationBuilder.AddColumn<int>(
                name: "FUN_RETIRADA_ID",
                table: "TB_ENTREGAS",
                type: "int",
                nullable: true,
                comment: "Chave estrangeira do funcionário que efetuou a entrega na retirada")
                .Annotation("Relational:ColumnOrder", 13);

            migrationBuilder.CreateIndex(
                name: "IX_TB_ENTREGAS_FUN_RETIRADA_ID",
                table: "TB_ENTREGAS",
                column: "FUN_RETIRADA_ID");

            migrationBuilder.AddForeignKey(
                name: "FK_ENTREGA_FUNCIONARIO_RETIRADA",
                table: "TB_ENTREGAS",
                column: "FUN_RETIRADA_ID",
                principalTable: "TB_FUNCIONARIOS",
                principalColumn: "FUN_ID",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ENTREGA_FUNCIONARIO_RETIRADA",
                table: "TB_ENTREGAS");

            migrationBuilder.DropIndex(
                name: "IX_TB_ENTREGAS_FUN_RETIRADA_ID",
                table: "TB_ENTREGAS");

            migrationBuilder.DropColumn(
                name: "ETG_CODIGO_RETIRADA",
                table: "TB_ENTREGAS");

            migrationBuilder.DropColumn(
                name: "ETG_DATA_NOTIFICACAO",
                table: "TB_ENTREGAS");

            migrationBuilder.DropColumn(
                name: "ETG_OBSERVACOES",
                table: "TB_ENTREGAS");

            migrationBuilder.DropColumn(
                name: "ETG_RETIRADO_POR",
                table: "TB_ENTREGAS");

            migrationBuilder.DropColumn(
                name: "FUN_RETIRADA_ID",
                table: "TB_ENTREGAS");
        }
    }
}
