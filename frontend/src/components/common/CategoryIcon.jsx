// 종류 그림. 그림이 없는 '기타'는 글자로 표시
function CategoryIcon({ category }) {
  return category.image ? (
    <img src={category.image} alt="" className="pixel-img" />
  ) : (
    <span className="category-badge">{category.label}</span>
  );
}

export default CategoryIcon;
