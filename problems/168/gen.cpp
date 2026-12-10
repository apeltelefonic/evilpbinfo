#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*167);
if(t==1){puts("2\n1213 3121\n100 10");return 0;}
if(t==2){puts("3\n0 0\n5 5\n1000000000000000000 1");return 0;}
int q=t<5?50:100000;printf("%d\n",q);
for(int i=0;i<q;i++){long long a=r()%1000000000000000001ULL;if(t<5)a%=100000;string s=to_string(a);shuffle(s.begin(),s.end(),r);
 if(s.size()>1&&s[0]=='0'){for(auto&ch:s)if(ch!='0'){swap(ch,s[0]);break;}}
 if(s[0]=='0'&&s.size()>1)s=to_string(a);
 long long b=stoll(s);if(r()%3==0){b=r()%1000000000000000001ULL;if(t<5)b%=100000;}if(r()%7==0){b=b/10;}
 printf("%lld %lld\n",a,b);}}
