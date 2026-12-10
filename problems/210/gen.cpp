#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*419);
if(t==1){puts("hwhuqd shghdsvd h dlfl");return 0;}
if(t==2){puts("e");return 0;}
int n=t<5?50:100000;int k=t==3?0:t==4?25:r()%26;string s;
while(1){s="";int f[26]={0};for(int i=0;i<n;i++){char ch;if(r()%6==0)ch=' ';else if(r()%(t==9?30:7)==0)ch='e';else ch='a'+r()%26;s+=ch;if(ch!=' ')f[ch-'a']++;}
 bool ok=true;for(int i=0;i<26;i++)if(i!=4&&f[i]>=f[4])ok=false;if(ok)break;}
for(auto&ch:s)if(ch!=' ')ch='a'+(ch-'a'+k)%26;while(s.back()==' ')s.back()='q';while(s[0]==' ')s[0]='q';puts(s.c_str());}
