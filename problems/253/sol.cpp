#include <cstdio>
#include <cstring>
#include <vector>
#include <algorithm>
char s[3005];
int main(){scanf("%s",s);int n=strlen(s);std::vector<int>p(n+1,0),c(n+1,0);for(int i=1;i<=n;i++){for(int j=1;j<=n;j++)c[j]=s[i-1]==s[n-j]?p[j-1]+1:std::max(p[j],c[j-1]);std::swap(p,c);}printf("%d\n",n-p[n]);}
