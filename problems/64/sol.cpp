#include <cstdio>
long long og(long long x){long long r=0;while(x){r=r*10+x%10;x/=10;}return r;}
bool pal(long long x){return og(x)==x;}
int main(){int n;scanf("%d",&n);int c=0;for(int i=0;i<n;i++){long long x;scanf("%lld",&x);if(pal(x+og(x)))c++;}printf("%d\n",c);}
