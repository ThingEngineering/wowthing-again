using System.ComponentModel.DataAnnotations.Schema;
using Wowthing.Lib.Enums;

namespace Wowthing.Lib.Models;

[Index(nameof(Type), nameof(Sha256), nameof(Format))]
public class Image
{
    public int Id { get; set; }
    public ImageType Type { get; set; }
    public ImageFormat Format { get; set; }

    [Column(TypeName = "char(64)")]
    public string Sha256 { get; set; }

    public byte[] Data { get; set; }

    public string Url => GetUrl(Type, Sha256, Format, Data != null);

    public string S3Path => GetS3Path(Type, Sha256, Format);

    public static string GetS3Path(ImageType type, string sha256, ImageFormat format) =>
        $"{(int)type}/{sha256[0]}/{sha256[1]}/{sha256}.{format.ToString().ToLower()}";

    public static string GetUrl(ImageType type, string sha256, ImageFormat format, bool hasData) =>
        hasData
            ? $"/image/{(int)type}/{sha256}.{format.ToString().ToLower()}"
            : $"/{GetS3Path(type, sha256, format)}";
}
