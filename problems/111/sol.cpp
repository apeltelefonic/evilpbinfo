#include <cstdio>
#include <cstring>
#include <algorithm>
static char a[5005],b[5005];static int p[5005],q[5005];
int main(){scanf("%s %s",a,b);int n=strlen(a),m=strlen(b);for(int i=1;i<=n;i++){for(int j=1;j<=m;j++)q[j]=a[i-1]==b[j-1]?p[j-1]+1:std::max(p[j],q[j-1]);memcpy(p,q,sizeof(int)*(m+1));}printf("%d\n",p[m]);}
