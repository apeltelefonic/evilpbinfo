#include <cstdio>
long long sc(unsigned long long x){long long s=0;while(x){s+=x%10;x/=10;}return s;}
int main(){int n;scanf("%d",&n);unsigned long long best=0;long long bs=-1;for(int i=0;i<n;i++){unsigned long long x;scanf("%llu",&x);long long s=sc(x);if(s>bs){bs=s;best=x;}}printf("%llu\n",best);}
