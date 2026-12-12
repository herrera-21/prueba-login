using System.ComponentModel.DataAnnotations;

namespace Productos.Api.Validation;

[AttributeUsage(AttributeTargets.Property | AttributeTargets.Field | AttributeTargets.Parameter)]
public sealed class DecimalPlacesAttribute(int decimalPlaces) : ValidationAttribute
{
    public int DecimalPlaces { get; } = decimalPlaces;

    public override bool IsValid(object? value)
    {
        if (value is null)
        {
            return true;
        }

        return value is decimal number && decimal.Round(number, DecimalPlaces) == number;
    }
}
