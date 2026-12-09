#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){ int t=atoi(v[1]); mt19937_64 r(t*7919+43); auto R=[&](long long a,long long b){return a+(long long)(r()%(unsigned long long)(b-a+1));};
 if(t==1){ printf("7\n5 16 3 16 7 2 1\n"); return 0; }
 auto pa=[&](vector<long long>&a){ for(size_t i=0;i<a.size();i++) printf("%lld%c",a[i],i+1==a.size()?'\n':' '); };
 int n= t==2?1: t<=4? R(2,10): t<=6?1000:100000; vector<long long>a(n); for(auto&x:a)x=R(0,t==3?3:1000000000); if(t==7) for(int i=0;i<n;i++)a[i]=n-i; if(t==8) for(int i=0;i<n;i++)a[i]=i; if(t==9) for(auto&x:a)x=666; printf("%d\n",n); pa(a);
}
