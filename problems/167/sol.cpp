#include <cstdio>
int main(){int n;scanf("%d",&n);long long f[10]={0};while(n--){long long x;scanf("%lld",&x);do{f[x%10]++;x/=10;}while(x);}int b=0;for(int d=1;d<10;d++)if(f[d]>f[b])b=d;printf("%d\n",b);}
