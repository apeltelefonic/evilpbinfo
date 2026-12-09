#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main(int argc,char**v){int t=atoi(v[1]);mt19937_64 r(t*7919+13);auto rnd=[&](ll a,ll b){return a+(ll)(r()%(unsigned long long)(b-a+1));};
if(t==1){puts("3051");return 0;}
 ll a[]={0,0,1,10,1000000000000000000LL,100200300,999999999999999999LL,0,0,0,0}; ll n=t>=7?rnd(1,1000000000000000000LL):a[t];
 printf("%lld\n",n);
}
