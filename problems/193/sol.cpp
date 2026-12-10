#include <cstdio>
bool pal(long long x,int b){int d[70],k=0;do{d[k++]=x%b;x/=b;}while(x);for(int i=0;i<k/2;i++)if(d[i]!=d[k-1-i])return false;return true;}
int main(){int n,b,c=0;scanf("%d %d",&n,&b);while(n--){long long x;scanf("%lld",&x);if(pal(x,b))c++;}printf("%d\n",c);}
