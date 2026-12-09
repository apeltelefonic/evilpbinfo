#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){ int t=atoi(v[1]); mt19937 r(t*76);
 if(t==1){puts("29\nvxiohwhoh vxqw dlfl");return 0;}
 long long K[]={0,0,0,26,1,25,1000000000,999999999,12345678,52,777777777}; int n=t<4?20:(t<7?1000:100000); if(t==2)n=1;
 string s(n,'a'); for(int i=0;i<n;i++) s[i]=(r()%5==0)?' ':'a'+r()%26; s[0]='z'; s[n-1]='a';
 printf("%lld\n%s\n",K[t],s.c_str()); }
