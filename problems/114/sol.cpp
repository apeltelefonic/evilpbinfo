#include <cstdio>
#include <cstring>
#include <algorithm>
static char a[3005],b[3005];static int p[3005],q[3005];
int main(){scanf("%s %s",a,b);int n=strlen(a),m=strlen(b);for(int j=0;j<=m;j++)p[j]=j;for(int i=1;i<=n;i++){q[0]=i;for(int j=1;j<=m;j++)q[j]=std::min({p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!=b[j-1])});memcpy(p,q,sizeof(int)*(m+1));}printf("%d\n",p[m]);}
