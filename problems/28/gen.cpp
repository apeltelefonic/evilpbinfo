#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main(int argc,char**v){int t=atoi(v[1]);mt19937_64 r(t*7919+13);auto rnd=[&](ll a,ll b){return a+(ll)(r()%(unsigned long long)(b-a+1));};
if(t==1){puts("100000");return 0;}
 ll a[]={0,0,0,56627,56628,4356,65,1000000000000000000LL,0,0,0}; ll s=a[t]; if(t>=8) s=rnd(0,1000000000000000000LL);
 printf("%lld\n",s);
}
