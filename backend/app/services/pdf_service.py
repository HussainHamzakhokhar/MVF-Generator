from pathlib import Path

from jinja2 import Environment, FileSystemLoader
from fpdf import FPDF

TEMPLATE_DIR = Path(__file__).parent.parent / "templates"
FONT_DIR = Path(__file__).parent.parent.parent / "fonts"

jinja_env = Environment(loader=FileSystemLoader(str(TEMPLATE_DIR)))


def reshape_urdu(text: str) -> str:
    """Process Urdu text for correct PDF rendering: reshape glyphs + bidi reorder."""
    if not text:
        return text
    try:
        import arabic_reshaper
        from bidi.algorithm import get_display
        reshaped = arabic_reshaper.reshape(text)
        return get_display(reshaped)
    except ImportError:
        return text


def render_document_html(template_slug: str, language: str, form_data: dict) -> str:
    """Render Jinja2 template with form data."""
    template_file = f"{template_slug}_{language}.html"
    template = jinja_env.get_template(template_file)

    # For Urdu, reshape all string values containing Urdu text
    if language == "ur":
        processed_data = {}
        for key, value in form_data.items():
            if isinstance(value, str) and key.endswith("_urdu"):
                processed_data[key] = reshape_urdu(value)
            else:
                processed_data[key] = value
        # Also reshape non-_urdu string fields that might contain Urdu
        for key, value in form_data.items():
            if key not in processed_data:
                processed_data[key] = value
        form_data = processed_data
        form_data["font_dir"] = FONT_DIR.resolve().as_uri()

    return template.render(**form_data)


def generate_pdf(template_slug: str, language: str, form_data: dict) -> bytes:
    """Generate PDF bytes from rendered HTML using fpdf2."""
    html_string = render_document_html(template_slug, language, form_data)

    pdf = FPDF()
    pdf.set_auto_page_break(auto=True, margin=20)
    pdf.add_page()

    # Register Urdu font if available
    nastaliq_path = FONT_DIR / "NotoNastaliqUrdu-Regular.ttf"
    if language == "ur" and nastaliq_path.exists():
        pdf.add_font("NotoNastaliq", "", str(nastaliq_path), uni=True)
        pdf.set_font("NotoNastaliq", size=12)
    else:
        pdf.set_font("Helvetica", size=11)

    try:
        pdf.write_html(html_string)
    except Exception:
        # Fallback: strip HTML tags and write as plain text
        import re
        text = re.sub(r'<style[^>]*>.*?</style>', '', html_string, flags=re.DOTALL)
        text = re.sub(r'<[^>]+>', '\n', text)
        text = re.sub(r'\n{3,}', '\n\n', text).strip()
        for line in text.split('\n'):
            line = line.strip()
            if line:
                pdf.multi_cell(0, 7, line)

    return pdf.output()
