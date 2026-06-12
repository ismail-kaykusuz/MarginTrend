using FluentMigrator;

namespace MarginTrend.Infrastructure.Migrations;

[Migration(1)]
public class Migration001_CreateSampleItems : Migration
{
    public override void Up()
    {
        Create.Table("sample_items")
            .WithColumn("id").AsInt32().PrimaryKey().Identity()
            .WithColumn("name").AsString(200).NotNullable()
            .WithColumn("value").AsDecimal(18, 2).NotNullable().WithDefaultValue(0)
            .WithColumn("created_at").AsDateTimeOffset().NotNullable().WithDefault(SystemMethods.CurrentUTCDateTime);
    }

    public override void Down()
    {
        Delete.Table("sample_items");
    }
}
