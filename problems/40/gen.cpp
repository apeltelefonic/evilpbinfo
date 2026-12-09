#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main(int argc,char**v){int t=atoi(v[1]);mt19937_64 r(t*7919+13);auto rnd=[&](ll a,ll b){return a+(ll)(r()%(unsigned long long)(b-a+1));};
ll a[]={0,666,2,1024,999999999989LL,1000000000000LL,963761198400LL,999966000289LL,2LL*999999999989LL/2,614889782588491410LL%1000000000000LL,0}; ll n=a[t]; if(t==8) n=999983LL*1000003LL; if(t==10) n=rnd(2,1000000000000LL);
 printf("%lld\n",n);
}
