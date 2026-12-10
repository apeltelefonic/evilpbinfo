#include <cstdio>
#include <cstring>
#include <vector>
#include <algorithm>
char a[3005],b[3005];
int main(){scanf("%s %s",a,b);int n=strlen(a),m=strlen(b);std::vector<int>p(m+1,0),c(m+1,0);for(int i=1;i<=n;i++){for(int j=1;j<=m;j++)c[j]=a[i-1]==b[j-1]?p[j-1]+1:std::max(p[j],c[j-1]);std::swap(p,c);}printf("%d\n",p[m]);}
