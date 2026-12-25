using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using EntregaSegura.Domain.Entities;

namespace EntregaSegura.Infra.Data.Configurations;

public class UsuarioConfiguration : IEntityTypeConfiguration<Usuario>
{
    public void Configure(EntityTypeBuilder<Usuario> builder)
    {
        builder.ToTable("TB_USUARIOS");

        builder.HasKey(u => u.Id)
            .HasName("PK_USUARIOS");

        builder.Property(u => u.Id)
            .HasColumnName("USR_ID")
            .HasColumnOrder(1)
            .ValueGeneratedOnAdd()
            .HasComment("Chave primária do usuário");

        builder.Property(u => u.Login)
            .HasColumnName("USR_LOGIN")
            .HasColumnOrder(2)
            .IsRequired()
            .HasColumnType("varchar(100)")
            .HasComment("Login do usuário");

        builder.Property(u => u.Senha)
            .HasColumnName("USR_SENHA")
            .HasColumnOrder(3)
            .IsRequired()
            .HasColumnType("varchar(200)")
            .HasComment("Hash da senha do usuário");

        builder.Property(u => u.DeveTrocarSenha)
            .HasColumnName("USR_DEVE_TROCAR_SENHA")
            .HasColumnOrder(7)
            .IsRequired()
            .HasComment("Indica que a senha é provisória e deve ser trocada no próximo acesso");

        builder.Property(u => u.SeloDeSeguranca)
            .HasColumnName("USR_SELO_SEGURANCA")
            .HasColumnOrder(8)
            .IsRequired()
            .HasColumnType("varchar(32)")
            .HasComment("Muda com senha, login ou perfil e invalida os tokens já emitidos");

        builder.Property(u => u.Perfil)
            .HasColumnName("USR_PERFIL")
            .HasColumnOrder(4)
            .IsRequired()
            .HasComment("Perfil de acesso do usuário");

        builder.Property(u => u.Foto)
            .HasColumnName("USR_FOTO")
            .HasColumnOrder(5)
            .HasColumnType("varchar(100)")
            .HasComment("Foto do usuário");

        builder.Property(u => u.PessoaId)
            .HasColumnName("USR_PESSOA_ID")
            .HasColumnOrder(6)
            .IsRequired()
            .HasComment("Chave estrangeira da pessoa do usuário");

        builder.ConfigurarDatasDeAuditoria("USR");

        builder.HasOne(u => u.Pessoa)
            .WithOne()
            .HasForeignKey<Usuario>(u => u.PessoaId)
            .HasConstraintName("FK_USUARIOS_PESSOAS")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(u => u.Login)
            .HasDatabaseName("IX_USR_LOGIN")
            .IsUnique();
    }
}