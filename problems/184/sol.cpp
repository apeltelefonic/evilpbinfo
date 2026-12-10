#include <cstdio>
int main(){int n;scanf("%d",&n);long long s[4]={0};for(int i=1;i<=n;i++)for(int j=1;j<=n;j++){long long x;scanf("%lld",&x);int d=i+j-(n+1);
if(i<j&&d<0)s[0]+=x;else if(i<j&&d>0)s[1]+=x;else if(i>j&&d>0)s[2]+=x;else if(i>j&&d<0)s[3]+=x;}printf("%lld %lld %lld %lld\n",s[0],s[1],s[2],s[3]);}
